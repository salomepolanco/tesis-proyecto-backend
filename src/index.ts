import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import { promises as fs } from 'fs';
import path from 'path';
import { calculateKPIs, saveResultsToJSON } from './services/financialAnalysis';
import langflowService from './services/langflowService';
import { CreditFormData, KPIsResult } from './types';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Endpoint para recibir datos del formulario y calcular KPIs
app.post('/api/calculate-kpis', async (req: Request, res: Response) => {
  try {
    const formData: CreditFormData = req.body;

    // Validar datos requeridos
    if (!formData.creditAmount || !formData.annualInterest || !formData.loanTerm || 
        !formData.monthlyIncome || formData.monthlyExpenses === undefined || 
        !formData.amortizationMethod) {
      return res.status(400).json({
        error: 'Faltan datos requeridos',
        required: [
          'creditAmount',
          'annualInterest',
          'loanTerm',
          'monthlyIncome',
          'monthlyExpenses',
          'amortizationMethod'
        ]
      });
    }

    // Calcular KPIs
    const kpisResult = calculateKPIs(formData);

    // Guardar resultados en JSON (sobrescribe el anterior)
    await saveResultsToJSON(kpisResult);

    // Leer el archivo kpis-results.json que acabamos de guardar
    let kpisDataFromFile: KPIsResult;
    try {
      const resultsFile = path.join(__dirname, '../data/kpis-results.json');
      const fileContent = await fs.readFile(resultsFile, 'utf-8');
      kpisDataFromFile = JSON.parse(fileContent);
    } catch (fileError) {
      console.error('Error al leer el archivo kpis-results.json:', fileError);
      // Si no se puede leer el archivo, usar los datos calculados directamente
      kpisDataFromFile = kpisResult;
    }

    // Llamar a Langflow enviando el contenido completo del JSON
    let langflowResponse = '';
    try {
      langflowResponse = await langflowService.runFlowWithJSON(kpisDataFromFile);
      console.log('✅ Respuesta de Langflow recibida exitosamente');
    } catch (langflowError) {
      console.error('Error al llamar a Langflow:', langflowError);
      const errorMessage =
        langflowError instanceof Error ? langflowError.message : String(langflowError);

      if (errorMessage.includes('not found')) {
        langflowResponse =
          'El flujo de Langflow configurado no existe. Verifica LANGFLOW_FLOW_ID en el .env del backend y reinicia el servidor.';
      } else {
        langflowResponse =
          'No se pudo obtener el análisis de Langflow en este momento. Por favor, intente nuevamente.';
      }
    }

    // Responder con los KPIs calculados y la respuesta de Langflow
    res.json({
      success: true,
      kpis: kpisResult,
      message: 'KPIs calculados y guardados exitosamente',
      langflowResponse: langflowResponse
    });

  } catch (error) {
    console.error('Error al calcular KPIs:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      message: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
});

// Endpoint de salud
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Backend funcionando correctamente' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

