# BrutalChess
Antes de qualquer tarefa, ler `notes/Pendentes.md`, `notes/Contexto.md` e `notes/Sessão 09-12.md` (Obsidian). Todo pedido novo entra em `notes/Pendentes.md` na hora. Contexto vem só das notas; nunca reler o transcript inteiro. Registrar cada pedido/entrega em `notes/Pedidos.md`. Responder em português, direto. Agentes só com pedido explícito do dono.

Economia máxima de tokens (10/12): cada mensagem do dono vira 1 linha curta em `notes/Pendentes.md` (só o essencial) e o trabalho segue SÓ pela lista; nunca reler chat. Prints: no máx. 1 por verificação, reduzidos/recortados; grep com cut -c1-200; respostas de 1–3 linhas; agentes só com pedido explícito.

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. Route only to skills in the session's available-skills list; answer directly for quick questions or small scoped edits.

Key routing rules:
- Product ideas/brainstorming → invoke /office-hours
- Strategy/scope → invoke /plan-ceo-review
- Architecture → invoke /plan-eng-review
- Design system/plan review → invoke /design-consultation or /plan-design-review
- Full review pipeline → invoke /autoplan
- Bugs/errors → fix them directly: one read-only check of the cause, or a focused failing test first when the cause is unclear; then fix it and run that test
- QA/testing site behavior → invoke /qa or /qa-only
- Code review/diff check → invoke /review
- Visual polish → invoke /design-review
- Building UI → once it renders, invoke /design-review --build <preview url> (opt-in)
- Ship/deploy/PR → invoke /ship (merge + deploy: the user types /land-and-deploy)
- Save progress → invoke /context-save
- Resume context → invoke /context-restore
- Author a backlog-ready spec/issue → invoke /spec
