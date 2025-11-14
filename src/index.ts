import express, { Request, Response } from 'express';
import cors from 'cors';
import { calculateKPIs, saveResultsToJSON } from './services/financialAnalysis';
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

    // Responder con los KPIs calculados
    res.json({
      success: true,
      kpis: kpisResult,
      message: 'KPIs calculados y guardados exitosamente'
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

