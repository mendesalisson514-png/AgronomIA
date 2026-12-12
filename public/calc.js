export const groups={
Agricultura:[
['População de plantas','Entrelinhas (m)|Entre plantas (m)','plantas/ha','10.000 ÷ (entrelinhas × entre plantas)',(a,b)=>10000/a/b,'Considera uma planta por posição em linhas uniformes.'],
['Sementes por metro','Meta (plantas/ha)|Entrelinhas (m)|Estabelecimento (%)','sementes/m','Meta × entrelinhas ÷ 10.000 ÷ fração estabelecida',(a,b,c)=>a*b/100/c,'Use a porcentagem de sementes que chegam à população final.'],
['Espaçamento na linha','Meta (plantas/ha)|Entrelinhas (m)','m','10.000 ÷ meta ÷ entrelinhas',(a,b)=>10000/a/b,'Distância teórica entre plantas.'],
['Densidade','Plantas contadas|Área amostrada (m²)','plantas/m²','Contagem ÷ área',(a,b)=>a/b,'Representa somente a área amostrada.'],
['Necessidade de sementes','Área (ha)|Meta (plantas/ha)|Estabelecimento (%)|Massa de mil sementes (g)','kg','Área × meta × massa de mil ÷ (1.000.000 × fração estabelecida)',(a,b,c,d)=>a*b*d/10000/c,'Massa teórica, sem reserva adicional.'],
['Produtividade','Massa colhida (kg)|Área colhida (ha)','kg/ha','Massa ÷ área',(a,b)=>a/b,'Sem correção de umidade.'],
['Área retangular','Comprimento (m)|Largura (m)','ha','Comprimento × largura ÷ 10.000',(a,b)=>a*b/10000,'Para talhões retangulares.'],
['Hectares em metros quadrados','Área (ha)','m²','Área × 10.000',a=>a*10000,'Conversão de superfície.'],
['Massa de nutriente','Produto (kg)|Teor declarado (%)','kg','Massa × teor ÷ 100',(a,b)=>a*b/100,'Mantém a forma do rótulo, por exemplo P₂O₅. Não define adubação.']],
Pecuária:[
['Lotação','Animais|Pasto (ha)','cabeças/ha','Animais ÷ área',(a,b)=>a/b,'Lotação observada, sem estimar capacidade de suporte.'],
['Unidades animais','Peso vivo total (kg)|Peso de referência por UA (kg)|Área (ha)','UA/ha','Peso total ÷ referência ÷ área',(a,b,c)=>a/b/c,'Use a referência adotada no seu sistema.'],
['Matéria seca','Massa verde (kg)|Matéria seca (%)','kg MS','Massa verde × fração seca',(a,b)=>a*b/100,'Massa após descontar a água.'],
['Forragem disponível','Massa seca (kg/ha)|Área (ha)|Aproveitamento (%)','kg MS','Massa × área × fração aproveitada',(a,b,c)=>a*b*c/100,'Estimativa para o período medido.'],
['Ganho médio diário','Peso inicial (kg)|Peso final (kg)|Dias','kg/dia','(Final − inicial) ÷ dias',(a,b,c)=>(b-a)/c,'Um valor negativo indica perda de peso.'],
['Conversão alimentar','Consumo total (kg MS)|Ganho de peso (kg)','kg MS/kg','Consumo ÷ ganho',(a,b)=>a/b,'Use o mesmo lote e período.'],
['Custo por animal','Custo (R$)|Animais','R$/cabeça','Custo ÷ animais',(a,b)=>a/b,'Média do lote.'],
['Custo por arroba','Custo (R$)|Arrobas produzidas','R$/@','Custo ÷ arrobas',(a,b)=>a/b,'Considere apenas a produção do período.']],
'Água e custos':[
['Volume de irrigação','Lâmina líquida (mm)|Área (ha)|Eficiência (%)','m³','Lâmina × área × 10 ÷ fração de eficiência',(a,b,c)=>a*b*1000/c,'Volume bruto para uma lâmina já definida.'],
['Tempo de irrigação','Volume bruto (m³)|Vazão (m³/h)','h','Volume ÷ vazão',(a,b)=>a/b,'Supõe vazão constante.'],
['Consumo de água','Vazão (L/min)|Tempo (min)','L','Vazão × tempo',(a,b)=>a*b,'Volume acumulado.'],
['Custo operacional','Custo (R$/h)|Tempo (h)|Área (ha)','R$/ha','Custo horário × tempo ÷ área',(a,b,c)=>a*b/c,'Custo médio da operação.'],
['Retorno sobre custo','Receita (R$)|Custo total (R$)','%','(Receita − custo) ÷ custo × 100',(a,b)=>(a-b)/b*100,'Resultado em relação ao custo informado.'],
['Margem de lucro','Receita (R$)|Custo total (R$)','%','(Receita − custo) ÷ receita × 100',(a,b)=>(a-b)/a*100,'Parcela da receita que sobra após os custos.']]}

