# Jarvis · Leitor de comportamento

App para ler livros, PDFs, artigos e estudos sobre comportamento humano, social e escolhas, marcando trechos por **lente** e anotando.

Projeto independente do Sistema RH (pasta própria, sem Supabase). Tudo fica no navegador (IndexedDB); nada é enviado a servidor.

## Rodar

```bash
cd jarvis
npm install
npm run dev
```

## O que faz

- Importa **PDF, EPUB, TXT, MD, HTML** (arrastar para a tela) e **colar texto** de artigos.
- Seleciona um trecho → barra com 7 lentes (teclas 1–7): Motivação, Escolha, Viés, Emoção, Social, Hábito, Ideia/dúvida.
- Cada marcação tem anotação própria, com a pergunta da lente como guia.
- Aba **Análise** por leitura (o que fez, qual escolha, o que motivou, ganhos e perdas).
- **Revisão**: todas as marcações de todas as leituras, com busca e filtro por lente.
- Exporta Markdown (por leitura ou tudo) e **backup/restauração** em JSON (inclui os PDFs).
- Lembra onde você parou; funciona offline depois da primeira abertura (instalável como app).

## Limites conhecidos

- PDF escaneado (só imagem) não tem texto selecionável; precisa de OCR antes.
- EPUB com DRM não abre.
- Marcação de texto não atravessa parágrafos.
- Dados vivem só neste navegador: use **Backup** com frequência.
