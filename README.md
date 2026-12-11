# SEI-Treino — Simulador Educacional de Processo Eletrônico

Aplicação web 100% front-end (estática) desenvolvida exclusivamente para fins educacionais, permitindo o treinamento prático diário de criação, tramitação, assinatura, controle de prazos e monitoramento geral de processos fictícios, seguindo as regras, abas, fluxos e simbologias do **Manual do Usuário SEI 4.0+**.

> **AVISO DE CONFORMIDADE:**  
> **SIMULADOR EDUCACIONAL FICTÍCIO** — Ambiente de treinamento baseado no Manual do SEI (dados fictícios sem validade jurídica). Não realiza conexão com APIs governamentais reais, não utiliza brasões oficiais e não armazena dados pessoais reais. Todos os dados são salvos localmente no navegador via `localStorage`.

---

## Funcionalidades Principais

- **Acesso ao Sistema (Login Fictício + 2FA Simulado):** Seleção de órgão fictício (`ORGAO-TREINO`), usuário fictício (`servidor.treino` ou `gestor.unidade`) e simulação didática da Autenticação em Dois Fatores (2FA).
- **Modo Dicas ao Redor de Cada Aba:** Botão no topo (`Modo Dicas: Ligado / Desligado`) que exibe balões explicativos `(?)` com **Nome da função**, **Para que serve** e **Regra prática do Manual SEI 4.0+** em todas as abas do menu lateral, barra superior e ícones do processo.
- **Guia Passo a Passo Interativo:** Painel lateral retrátil com 5 missões práticas (Criar processo, Incluir documento, Assinar, Tramitar, Monitorar prazos e andamento) que avançam automaticamente conforme as ações do usuário.
- **Todas as 18 Abas do Menu Principal (em ordem alfabética):** Acompanhamento Especial, Base de Conhecimento, Blocos (Assinatura, Reunião e Internos), Contatos, Controle de Prazos, Controle de Processos, Estatísticas, Favoritos, Grupos, Iniciar Processo, Lixeira, Marcadores, Painel de Controle, Pesquisa Avançada, Pontos de Controle, Processos Sobrestados, Retorno Programado e Textos Padrão.
- **Barra Superior (10 funções) + Atalhos de Teclado Reais:** `ALT+F2`, `ALT+F3`, `ALT+F9`, `CTRL+ALT+S` (salvar documento) e `CTRL+SHIFT+A` (assinar documento com senha fictícia `123456`).
- **Geração Real de PDF e ZIP:** Exportação real de processos em PDF (`jspdf`) e ZIP (`jszip`) diretamente no navegador, além de **Exportar Backup JSON**, **Importar JSON** e **Resetar Ambiente**.

---

## Como Executar Localmente

### Pré-requisitos
- Node.js 18+ e npm

### Instalação e Execução
```bash
npm install
npm run dev
```
Acesse no navegador o endereço exibido pelo Vite (geralmente `http://localhost:5173`).

### Build de Produção
```bash
npm run build
```
Os arquivos estáticos serão gerados na pasta `dist/`.

---

## Como Enviar ao GitHub e Publicar no Netlify

### 1. Enviar para o GitHub
```bash
git init
git add .
git commit -m "feat: versão inicial do SEI-Treino"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/sei-treino.git
git push -u origin main
```

### 2. Publicar no Netlify (`https://app.netlify.com/`)
1. Acesse [app.netlify.com](https://app.netlify.com/) e clique em **Add new site > Import an existing project**.
2. Conecte sua conta do GitHub e selecione o repositório `sei-treino`.
3. O Netlify detectará automaticamente o arquivo `netlify.toml` já configurado na raiz:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Clique em **Deploy site**. O roteamento SPA já está coberto tanto pelo `netlify.toml` quanto por `public/_redirects`.
