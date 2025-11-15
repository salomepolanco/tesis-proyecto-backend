import express, { Request, Response } from 'express';
import cors from 'cors';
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

    // Preparar el mensaje para Langflow con los KPIs y datos del formulario
    const langflowInput = `Analiza los siguientes datos financieros y de preferencias de vivienda:

DATOS FINANCIEROS:
- Ingresos mensuales netos: $${kpisResult.monthlyIncome.toFixed(2)}
- Gastos fijos mensuales: $${kpisResult.monthlyExpenses.toFixed(2)}
- Aporte inicial disponible: $${kpisResult.initialContribution.toFixed(2)}
- Monto del crédito: $${kpisResult.P.toFixed(2)}
- Valor máximo de inmueble: $${kpisResult.valorMaxInmueble.toFixed(2)}
- Tasa de interés anual: ${(kpisResult.i * 12 * 100).toFixed(2)}%
- Plazo del crédito: ${kpisResult.n} meses (${kpisResult.n / 12} años)
- Método de amortización: ${kpisResult.amortizationMethod}

KPIs CALCULADOS:
- Cuota mensual (C): $${kpisResult.C.toFixed(2)}
- Relación cuota-ingreso (RCI): ${(kpisResult.RCI * 100).toFixed(2)}%
- Ahorro residual mensual (ARM): $${kpisResult.ARM.toFixed(2)}
- Total a pagar (TP): $${kpisResult.TP.toFixed(2)}
- Total de intereses (IT): $${kpisResult.IT.toFixed(2)}
- Ratio de endeudamiento total (RET): ${(kpisResult.RET * 100).toFixed(2)}%

PREFERENCIAS DE UBICACIÓN:
- Parroquia: ${kpisResult.parroquia || 'No especificada'}
- Barrio: ${kpisResult.barrio || 'No especificado'}

CARACTERÍSTICAS DE LA PROPIEDAD DESEADA:
- Habitaciones: ${kpisResult.bedrooms || 'No especificado'}
- Baños: ${kpisResult.bathrooms || 'No especificado'}
- Parques cercanos (800m): ${kpisResult.parks || 0}
- Paradas de bus (800m): ${kpisResult.busStops || 0}
- Centros de salud (800m): ${kpisResult.healthCenters || 0}

Por favor, proporciona un análisis completo y recomendaciones basadas en estos datos.`;

    // Llamar a Langflow para obtener análisis
    let langflowResponse = '';
    try {
      langflowResponse = await langflowService.runFlow(langflowInput);
    } catch (langflowError) {
      console.error('Error al llamar a Langflow:', langflowError);
      // Continuar sin la respuesta de Langflow, pero registrar el error
      langflowResponse = 'No se pudo obtener el análisis de Langflow en este momento.';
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

