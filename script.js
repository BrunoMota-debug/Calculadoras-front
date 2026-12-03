// Formata número como moeda brasileira
function moeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Pega o valor de um input como número
function num(id) {
  return parseFloat(document.getElementById(id).value);
}

/* ---------- IMC ---------- */
// IMC = peso / altura²
function calcularIMC() {
  const peso = num("imc-peso");
  const altura = num("imc-altura");
  const saida = document.getElementById("imc-resultado");

  if (!(peso > 0) || !(altura > 0)) {
    saida.innerHTML = '<span class="erro">Informe peso e altura válidos.</span>';
    return;
  }

  const imc = peso / (altura * altura);

  // Classificação da OMS
  let classe;
  if (imc < 18.5) classe = "Abaixo do peso";
  else if (imc < 25) classe = "Peso normal";
  else if (imc < 30) classe = "Sobrepeso";
  else if (imc < 35) classe = "Obesidade grau I";
  else if (imc < 40) classe = "Obesidade grau II";
  else classe = "Obesidade grau III";

  saida.textContent = `IMC: ${imc.toFixed(2)} - ${classe}`;
}

/* ---------- TMB ---------- */
// Equação de Harris-Benedict (peso em kg, altura em cm)
function calcularTMB() {
  const sexo = document.getElementById("tmb-sexo").value;
  const peso = num("tmb-peso");
  const altura = num("tmb-altura");
  const idade = num("tmb-idade");
  const saida = document.getElementById("tmb-resultado");

  if (!(peso > 0) || !(altura > 0) || !(idade > 0)) {
    saida.innerHTML = '<span class="erro">Preencha todos os campos.</span>';
    return;
  }

  let tmb;
  if (sexo === "m") {
    tmb = 66.5 + 13.75 * peso + 5.003 * altura - 6.755 * idade;
  } else {
    tmb = 655.1 + 9.563 * peso + 1.850 * altura - 4.676 * idade;
  }

  saida.textContent = `TMB: ${tmb.toFixed(0)} kcal/dia`;
}

/* ---------- Salário líquido ---------- */
// Tabelas de 2026. Cada faixa: [limite, alíquota, parcela a deduzir]
const TABELA_INSS = [
  [1621.00, 0.075, 0],
  [2902.84, 0.09, 24.32],
  [4354.27, 0.12, 111.40],
  [8475.55, 0.14, 198.49], // teto do INSS
];

const TABELA_IR = [
  [2428.80, 0, 0],
  [2826.65, 0.075, 182.16],
  [3751.05, 0.15, 394.16],
  [4664.68, 0.225, 675.49],
  [Infinity, 0.275, 908.73],
];

const DEDUCAO_DEPENDENTE = 189.59;
const DEDUCAO_SIMPLIFICADA = 607.20;

// Acha a faixa em que o valor se encaixa e aplica: valor * alíquota - parcela
function aplicarTabela(valor, tabela) {
  for (const [limite, aliquota, deducao] of tabela) {
    if (valor <= limite) return Math.max(0, valor * aliquota - deducao);
  }
}

function calcularSalario() {
  const bruto = num("sal-bruto");
  const dependentes = parseInt(document.getElementById("sal-dep").value) || 0;
  const saida = document.getElementById("sal-resultado");

  if (!(bruto > 0)) {
    saida.innerHTML = '<span class="erro">Informe um salário válido.</span>';
    return;
  }

  // Acima do teto, o INSS é sempre o valor máximo
  const inss = aplicarTabela(Math.min(bruto, 8475.55), TABELA_INSS);

  // Base do IR: usa a dedução mais vantajosa (legal ou simplificada)
  const deducaoLegal = inss + dependentes * DEDUCAO_DEPENDENTE;
  const base = bruto - Math.max(deducaoLegal, DEDUCAO_SIMPLIFICADA);
  let irrf = aplicarTabela(base, TABELA_IR);

  // Redução da Lei 15.270/2025 (calculada sobre o salário bruto)
  let reducao = 0;
  if (bruto <= 5000) reducao = irrf;                          // isento
  else if (bruto <= 7350) reducao = 978.62 - 0.133145 * bruto; // redução parcial
  irrf = Math.max(0, irrf - reducao);

  const liquido = bruto - inss - irrf;

  saida.innerHTML = `
    Salário bruto: ${moeda(bruto)}<br>
    INSS: - ${moeda(inss)}<br>
    IRRF: - ${moeda(irrf)}<br>
    <strong>Salário líquido: ${moeda(liquido)}</strong>`;
}

