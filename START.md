# So startest du

1. Ordner in VS Code öffnen. Plan als `input/plaene.pdf` ablegen.
2. Im Terminal: `git init`, dann `pip install pymupdf`. Node 22.23.4 oder neuer nötig.
3. In Claude Code: `/plugin install frontend-design@claude-plugins-official` und `/plugin install context7@claude-plugins-official`
4. Nacheinander eingeben, jeweils erst nach deiner Freigabe der letzten Phase:

        Lies CLAUDE.md und führe prompts/00-setup.md aus.
        Führe prompts/01-verstehen.md aus.
        ... bis prompts/08-beweis.md

5. Nach jeder Freigabe: "Committe diese Phase." Zwischen den Phasen `/clear`, damit der Kontext klein bleibt.

Plan selbst prüfen: `node abnahme/pruefe-plan.mjs`
