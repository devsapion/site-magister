/**
 * Recebe os formulários do site da Sapion Magister, registra cada envio na planilha em que este
 * script está e avisa a equipe comercial por e-mail. Passo a passo da instalação: README.md.
 *
 * A linha abaixo limita o acesso do script a esta planilha (e não a todas as da conta).
 * @OnlyCurrentDoc
 */

const DESTINATARIO = "comercial@sapion.com.br";
const ABA = "Solicitações";

/** Campos aceitos, na ordem das colunas e do e-mail. Qualquer outro campo é ignorado. */
const CAMPOS = {
  assunto: "Assunto",
  nome: "Nome",
  email: "E-mail",
  celular: "Celular",
  cargo: "Cargo",
  municipio: "Município",
  uf: "UF",
  instituicao: "Instituição",
  tipo_instituicao: "Tipo da instituição",
  instituicao_ensino: "Trabalha em instituição de ensino",
  interesse: "Interesse",
  material: "Material",
  observacoes: "Observações",
  mensagem: "Mensagem",
  origem: "Origem no site",
};

/** Chamada pelo site a cada formulário enviado. */
function doPost(e) {
  try {
    receber(JSON.parse(e.postData.contents));
    return responder({ success: true });
  } catch (erro) {
    console.error(erro);
    return responder({ success: false });
  }
}

/** Abrir o endereço do script no navegador mostra se ele está publicado para qualquer pessoa. */
function doGet() {
  return ContentService.createTextOutput("Formulário da Sapion Magister ativo.");
}

/** Rode uma vez pelo editor para autorizar o script e conferir a planilha e o e-mail. */
function testar() {
  receber({
    assunto: "Teste do formulário do site",
    nome: "Teste",
    email: DESTINATARIO,
    observacoes: "Envio de teste. Pode ignorar.",
    origem: "editor-do-script",
  });
}

function receber(dados) {
  const campos = {};
  for (const nome of Object.keys(CAMPOS)) campos[nome] = String(dados[nome] ?? "").trim().slice(0, 2000);
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(campos.email)) throw new Error("E-mail inválido");

  // A planilha é o histórico: se ela falhar, o e-mail ainda precisa sair.
  try {
    registrar(campos);
  } catch (erro) {
    console.error(erro);
  }
  avisar(campos);
}

function registrar(campos) {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  const aba = planilha.getSheetByName(ABA) ?? planilha.insertSheet(ABA);
  if (aba.getLastRow() === 0) {
    aba.appendRow(["Recebido em", ...Object.values(CAMPOS)]);
    aba.setFrozenRows(1);
  }
  // O apóstrofo faz a planilha guardar texto puro: um "=..." digitado no site não vira fórmula.
  aba.appendRow([new Date(), ...Object.values(campos).map((valor) => valor && `'${valor}`)]);
}

function avisar(campos) {
  const linhas = Object.keys(CAMPOS)
    .filter((nome) => nome !== "assunto" && campos[nome])
    .map((nome) => `${CAMPOS[nome]}: ${campos[nome]}`);
  MailApp.sendEmail({
    to: DESTINATARIO,
    replyTo: campos.email,
    name: "Site Sapion Magister",
    subject: (campos.assunto || "Contato pelo site").replace(/\s+/g, " ").slice(0, 200),
    body: linhas.join("\n"),
  });
}

function responder(resposta) {
  return ContentService.createTextOutput(JSON.stringify(resposta)).setMimeType(ContentService.MimeType.JSON);
}
