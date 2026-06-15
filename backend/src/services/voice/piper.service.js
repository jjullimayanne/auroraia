const path = require("path");
const fs = require("fs");
const os = require("os");
const { spawn } = require("child_process");

const {
  piperBin,
  piperModel,
  piperConfig,
  piperPython,
  piperScript,
  piperRuntimeDir,
} = require("../../config/env");

function modelFilesExist() {
  return fs.existsSync(piperModel) && fs.existsSync(piperConfig);
}

function binaryExists() {
  return fs.existsSync(piperBin) && fs.statSync(piperBin).mode & 0o111;
}

function pythonEngineExists() {
  return (
    fs.existsSync(piperPython) &&
    fs.existsSync(piperScript) &&
    modelFilesExist()
  );
}

function isAvailable() {
  return modelFilesExist() && (binaryExists() || pythonEngineExists());
}

function getEngine() {
  if (binaryExists() && modelFilesExist()) {
    return "piper-binary";
  }

  if (pythonEngineExists()) {
    return "piper-python";
  }

  return "unavailable";
}

function getStatus() {
  const engine = getEngine();

  if (engine === "unavailable") {
    return {
      available: false,
      engine: "piper",
      message: "Piper não instalado. Rode: npm run setup:piper",
    };
  }

  return {
    available: true,
    engine,
    model: path.basename(piperModel),
  };
}

function getLibraryEnv() {
  const env = { ...process.env };

  if (process.platform === "darwin") {
    env.DYLD_LIBRARY_PATH = [piperRuntimeDir, env.DYLD_LIBRARY_PATH]
      .filter(Boolean)
      .join(":");
  } else {
    env.LD_LIBRARY_PATH = [piperRuntimeDir, env.LD_LIBRARY_PATH]
      .filter(Boolean)
      .join(":");
  }

  return env;
}

function synthesizeWithBinary(text, outputFile) {
  return new Promise((resolve, reject) => {
    const args = [
      "--model",
      piperModel,
      "--config",
      piperConfig,
      "--output_file",
      outputFile,
    ];

    const proc = spawn(piperBin, args, {
      cwd: piperRuntimeDir,
      env: getLibraryEnv(),
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stderr = "";

    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    proc.on("error", reject);

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || `Piper binary exit ${code}`));
        return;
      }

      resolve();
    });

    proc.stdin.write(text.trim());
    proc.stdin.end();
  });
}

function synthesizeWithPython(text, outputFile) {
  return new Promise((resolve, reject) => {
    const proc = spawn(piperPython, [piperScript, piperModel, outputFile], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stderr = "";

    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    proc.on("error", reject);

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || `Piper python exit ${code}`));
        return;
      }

      resolve();
    });

    proc.stdin.write(text.trim());
    proc.stdin.end();
  });
}

async function synthesize(text) {
  if (!text?.trim()) {
    throw new Error("Texto vazio.");
  }

  if (!isAvailable()) {
    throw new Error("Piper indisponível.");
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "aurora-piper-"));
  const outputFile = path.join(tmpDir, "speech.wav");

  try {
    if (binaryExists()) {
      try {
        await synthesizeWithBinary(text, outputFile);
      } catch (binaryError) {
        if (!pythonEngineExists()) {
          throw binaryError;
        }

        await synthesizeWithPython(text, outputFile);
      }
    } else {
      await synthesizeWithPython(text, outputFile);
    }

    return fs.readFileSync(outputFile);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

module.exports = {
  synthesize,
  getStatus,
  isAvailable,
};
