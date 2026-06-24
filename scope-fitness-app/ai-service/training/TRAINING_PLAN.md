# AI training plan

The chatbot is dataset-grounded out of the box (no training required): it retrieves
real foods (Open Food Facts) and exercises (Gym Exercises dataset) at query time. The
files in `app/knowledge/` are the live source.

## Optional fine-tuning (data is generated from the same datasets)

1. Build the dataset (already produces `datasets/fitness_finetune.jsonl`):
   ```bash
   python training/build_finetune_dataset.py     # ~2,600 grounded Q&A pairs
   python training/preprocess_dataset.py          # validate format
   ```
   Examples cover food macros, exercise recommendations by muscle, and safety responses.

2. Fine-tune (OpenAI example):
   ```bash
   openai api fine_tuning.jobs.create \
     -t datasets/fitness_finetune.jsonl \
     -m gpt-4o-mini
   ```
   Then set `OPENAI_MODEL` to the resulting model id and `AI_PROVIDER=openai`.

## For real production quality
- Expand to 1,000+ coach-reviewed Q&A pairs and validated nutrition content.
- Add more safety examples (injury, illness, eating disorders, dangerous supplements).
- Hold out an evaluation set and have a coach / health professional review outputs.

## RAG (already partially implemented)
`app/services/llm_service.py` injects relevant foods/exercises from the datasets into
the prompt before calling the LLM. To scale, move retrieval to a vector DB (pgvector or
Qdrant) and store technique guides, nutrition basics, and coach-approved answers.
