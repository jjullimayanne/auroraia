# Aurora — Assistente pessoal

## Engines locais (sem API)

| Engine | Função | RAM | Setup |
|--------|--------|-----|-------|
| **Piper** | Voz natural pt-BR | ~150 MB | `npm run setup:piper` |
| **Ollama** | IA local (intents) | ~1–2 GB sob demanda | `npm run setup:ollama` |
| **Regex** | Comandos rápidos | ~0 | Já incluso |

## Desenvolvimento local

### 1. Backend

```bash
cd backend
cp ../.env.example .env
npm install
npm run setup:piper    # voz local
npm run setup:ollama   # IA local (precisa Ollama instalado)
npm start
```

### 2. Frontend

```bash
npx serve frontend -l 8080
```

Ou via Docker:

```bash
docker compose up --build
```

- Frontend: http://localhost:8080
- API: http://localhost:3000/api/v1
- Ollama: http://localhost:11434

## Modelo IA recomendado (8 GB RAM)

```bash
ollama pull llama3.2:1b
```

Alternativa com mais qualidade (se couber na RAM):

```bash
ollama pull qwen2.5:3b-instruct-q4_K_M
```

Defina no `.env`:

```
OLLAMA_MODEL=llama3.2:1b
```

## Fluxo de voz

1. Browser escuta (Web Speech API — Vosk na próxima fase)
2. Comando vai para `POST /voice/command`
3. **Regex** tenta primeiro (rápido, zero RAM)
4. Se falhar → **Ollama** interpreta (IA local)
5. Resposta falada via **Piper** (fallback: browser TTS)

## Comandos de voz

- "Aurora, que horas são?"
- "Aurora, pesquisar Google Raspberry Pi"
- "Aurora, adicionar tarefa estudar Docker"
- "Aurora, listar tarefas"
- "Aurora, atividade 1 concluída"
- "Aurora, remover atividade 2"
- "Aurora, me conta uma curiosidade sobre tecnologia" (Ollama)

## Endpoints novos

```
POST /api/v1/voice/speak     # texto → audio/wav (Piper)
GET  /api/v1/voice/engines   # status Piper + Ollama
GET  /api/v1/status          # inclui engines
```
