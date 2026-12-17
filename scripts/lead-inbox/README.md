# Recebimento dos formulários pelo Google

O script [`Code.gs`](Code.gs) recebe os formulários do site (solicitação de proposta, contato e download de materiais), guarda cada envio em uma planilha e manda um e-mail para comercial@sapion.com.br. Ele roda na conta Google da Sapion.

## Instalação

Use uma conta da empresa, de preferência a comercial@, e não uma conta pessoal: os e-mails saem em nome dela, e o script para de funcionar se ela for desativada.

1. Crie uma planilha em [sheets.new](https://sheets.new) e dê um nome a ela, por exemplo "Solicitações do site".
2. Na planilha, abra **Extensões → Apps Script**.
3. Apague o conteúdo do editor, cole todo o conteúdo de [`Code.gs`](Code.gs) e salve.
4. Ao lado de **Executar**, escolha a função `testar`, clique em **Executar** e autorize o acesso. Se o Google avisar que o app não foi verificado, abra **Avançado** e continue: o script é de vocês.
5. Confira se chegou um e-mail "Teste do formulário do site" e se a planilha ganhou a aba "Solicitações".
6. Clique em **Implantar → Nova implantação**, escolha o tipo **App da Web** e preencha:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa (não escolha "Qualquer pessoa com uma Conta do Google")
7. Clique em **Implantar** e copie a **URL do app da Web**, que termina em `/exec`.
8. Abra essa URL em uma janela anônima. Deve aparecer "Formulário da Sapion Magister ativo.". Se pedir login, o acesso do passo 6 não ficou como "Qualquer pessoa" ou o administrador do Google Workspace bloqueia essa opção.

## Ligar o site ao script

Cadastre a URL como a variável `NEXT_PUBLIC_CONTACT_ENDPOINT` do repositório, em **Settings → Secrets and variables → Actions → Variables**, e publique o site de novo.

## Alterar o script depois

Depois de editar o código, use **Implantar → Gerenciar implantações → Editar → Versão: Nova versão**. Assim a URL continua a mesma. Uma "Nova implantação" gera outra URL.
