# Alexithymia

## 1. Objetivo, experiência e conteúdo

Ajudar pessoas com alexitimia a perceber, identificar, compreender, comunicar e lidar com sentimentos. O aplicativo oferece educação e reflexão pessoal para adultos. Não implemente diagnósticos, pontuações clínicas ou promessas de tratamento ou melhora.

- Projete o registro cotidiano para levar aproximadamente dez segundos. Trate esse tempo como meta de usabilidade e preserve a liberdade de decidir no próprio ritmo. Mantenha a interface profissional, minimalista e intuitiva, com perguntas curtas, respostas por toque e salvamento direto, sem digitação ou conta obrigatórias.
- Preserve o zoom das rodas e o toque prolongado para ver explicações sem selecionar a opção. Mantenha a alternativa em lista, a navegação por teclado, o foco visível e a preferência por movimento reduzido. Dê suporte a iPhone, Android e desktop, em português e inglês. Ao alterar termos ou caminhos, revise rótulos, descrições, atributos acessíveis, exemplos e fontes nos dois idiomas.
- Permita salvar escolhas parciais, várias sensações físicas ou um momento sem emoção nomeada. Separe necessidades fisiológicas de pistas emocionais. Nunca atribua automaticamente uma emoção a uma sensação física. Uma pista pode sugerir vocabulário e a pessoa decide se alguma palavra combina.
- Mantenha explicações detalhadas, sugestões de ações, exemplos de comunicação e a biblioteca ilustrada acessíveis depois de salvar ou em uma área de consulta. Fundamente informações psicológicas em literatura científica ou instituições confiáveis. Registre a fonte, a data de revisão e os limites da evidência em `docs/mvp-scope.md`.

## 2. Arquitetura, trabalho offline e privacidade

- Evolua o aplicativo existente. `index.html` contém o MVP estático. `training/` e `journey/` são protótipos fora do fluxo principal. Use os mecanismos existentes e evite dependências desnecessárias. Não introduza serviços pagos.
- Preserve a operação offline depois do primeiro acesso online. Limite `sw.js` à página pública das rodas e aos recursos de instalação. Mantenha os registros e rascunhos no navegador. Preserve IDs, datas, caminhos, versões da taxonomia e a leitura de formatos antigos. Valide o backup JSON antes de restaurar e acrescente apenas registros com IDs novos. Lembre que o backup contém dados privados e que o navegador pode limpar o armazenamento local.
- `account/` é uma prévia de autenticação. Mantenha a sincronização desativada até haver consentimento explícito, revisão de privacidade, exportação e exclusão, e verificação de ponta a ponta de autenticação e isolamento entre contas. Preserve o acesso por proprietário no Supabase e use apenas a chave publicável no navegador. Mantenha segredos e registros reais fora do GitHub, de logs, URLs e ferramentas de análise. Use `supabase/migrations/` como fonte do esquema aplicado.

## 3. Desenvolvimento, testes e publicação

1. Antes de implementar, leia o código, `docs/mvp-scope.md`, os testes e as issues relacionadas. Tome decisões técnicas autonomamente dentro do escopo e registre decisões e mudanças de comportamento verificadas na documentação.
2. Execute testes funcionais e visuais em português e inglês, em telas mobile e desktop, com dados fictícios. Na raiz, execute `node tests/mvp-smoke.cjs` com Playwright e Microsoft Edge instalados. Verifique zoom, toque prolongado, salvamento, retomada offline e compatibilidade com registros e backups conforme a mudança. Para dispositivos reais e tecnologias assistivas, siga `docs/beta-test-protocol.md`. Registre o ambiente, o resultado e o que ficou pendente. Só declare aprovado um teste que foi executado.
3. Ao alterar a conta, edite `account/account.source.js`, instale as versões fixadas com `npm ci` e regenere o bundle com `npx --no-install esbuild account/account.source.js --bundle --minify --format=esm --outfile=account/account.bundle.js`. Para mudanças no esquema ou nas permissões, rode `supabase/tests/journal_isolation.sql` em um banco de teste com a migração aplicada e identidades sintéticas. Valide e-mail e recuperação de senha em um ambiente de teste de autenticação.
4. Prepare commits e pull requests com o escopo, os testes executados e as pendências. Depois da integração na `main`, confirme que o GitHub Pages publicou o commit integrado, abra o site publicado e verifique os fluxos afetados.
