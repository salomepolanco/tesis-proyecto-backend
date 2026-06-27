import 'dotenv/config';

const baseURL = (process.env.LANGFLOW_BASE_URL || 'http://127.0.0.1:7860').replace(/\/$/, '');
const apiKey = process.env.LANGFLOW_API_KEY?.trim();
const flowId = process.env.LANGFLOW_FLOW_ID?.trim();

if (!apiKey) {
  console.error('Falta LANGFLOW_API_KEY en .env');
  process.exit(1);
}

async function main() {
  console.log(`Langflow base URL: ${baseURL}`);

  const health = await fetch(`${baseURL}/health`);
  console.log(`Health: ${health.status} ${health.status === 200 ? 'OK' : 'FAIL'}`);

  const flowsRes = await fetch(`${baseURL}/api/v1/flows`, {
    headers: { 'x-api-key': apiKey, Accept: 'application/json' },
  });

  if (!flowsRes.ok) {
    console.error('No se pudieron listar flujos:', flowsRes.status, await flowsRes.text());
    process.exit(1);
  }

  const flows = await flowsRes.json();
  console.log('\nFlujos disponibles:');
  for (const flow of flows) {
    console.log(`- ${flow.name} → ${flow.id}`);
  }

  if (!flowId) {
    console.log('\nConfigura LANGFLOW_FLOW_ID en .env con uno de los IDs anteriores.');
    return;
  }

  console.log(`\nProbando flujo configurado: ${flowId}`);
  const runRes = await fetch(`${baseURL}/api/v1/run/${flowId}?stream=false`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      input_value: 'Prueba de conexión desde backend',
      output_type: 'chat',
      input_type: 'chat',
    }),
  });

  if (!runRes.ok) {
    console.error('Error al ejecutar flujo:', runRes.status, await runRes.text());
    process.exit(1);
  }

  console.log('Flujo ejecutado correctamente.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
