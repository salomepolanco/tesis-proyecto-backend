import { promises as fs } from 'fs';
import path from 'path';
import { CreditFormData, KPIsResult } from '../types';

/**
 * Calcula la cuota mensual según el método de amortización
 * Retorna la primera cuota (para método alemán) o la cuota fija (para método francés)
 */
function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  numberOfPayments: number,
  method: 'francesa' | 'alemana'
): number {
  const monthlyRate = annualRate / 12;

  if (method === 'francesa') {
    // Método Francés: Cuota fija
    if (monthlyRate === 0) {
      return principal / numberOfPayments;
    }
    return (
      principal *
      (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1)
    );
  } else {
    // Método Alemán: Amortización constante
    // La primera cuota es la más alta
    const constantAmortization = principal / numberOfPayments;
    const interest = principal * monthlyRate;
    return constantAmortization + interest;
  }
}

/**
 * Calcula el total pagado según el método de amortización
 * Para método francés: C × n (cuota fija)
 * Para método alemán: suma de todas las cuotas (varían)
 */
function calculateTotalPaid(
  principal: number,
  annualRate: number,
  numberOfPayments: number,
  method: 'francesa' | 'alemana'
): number {
  const monthlyRate = annualRate / 12;

  if (method === 'francesa') {
    // Método Francés: Cuota fija, entonces TP = C × n
    const C = calculateMonthlyPayment(principal, annualRate, numberOfPayments, method);
    return C * numberOfPayments;
  } else {
    // Método Alemán: Sumar todas las cuotas (varían)
    const constantAmortization = principal / numberOfPayments;
    let remainingBalance = principal;
    let totalPaid = 0;

    for (let i = 0; i < numberOfPayments; i++) {
      const interest = remainingBalance * monthlyRate;
      let principalPayment = constantAmortization;
      
      // Ajustar el último pago
      if (i === numberOfPayments - 1) {
        principalPayment = remainingBalance;
      }
      
      const monthlyPayment = principalPayment + interest;
      totalPaid += monthlyPayment;
      remainingBalance = Math.max(0, remainingBalance - principalPayment);
    }

    return totalPaid;
  }
}

/**
 * Calcula todos los KPIs financieros según las fórmulas proporcionadas
 */
export function calculateKPIs(formData: CreditFormData): KPIsResult {
  // Variables base
  const P = formData.creditAmount;                    // Monto del crédito
  const annualInterest = formData.annualInterest;     // Tasa de interés anual (%)
  const i = annualInterest / (12 * 100);              // Tasa mensual = interés anual / (12 × 100)
  const n = formData.loanTerm * 12;                   // Total de meses = plazo años × 12

  // Calcular cuota mensual (C) según el método
  const C = calculateMonthlyPayment(P, annualInterest / 100, n, formData.amortizationMethod);

  // KPI 1: Relación cuota-ingreso (RCI) = C / Ingresos netos
  const RCI = formData.monthlyIncome > 0 ? C / formData.monthlyIncome : 0;

  // KPI 2: Ahorro residual mensual (ARM) = Ingresos - (Gastos fijos + C)
  const ARM = formData.monthlyIncome - (formData.monthlyExpenses + C);

  // KPI 3: Total pagado (TP)
  // Para método francés: TP = C × n
  // Para método alemán: suma de todas las cuotas
  const TP = calculateTotalPaid(P, annualInterest / 100, n, formData.amortizationMethod);

  // KPI 4: Interés total (IT) = TP - P
  const IT = TP - P;

  // KPI 5: Ratio de endeudamiento total (RET) = (Gastos fijos + C) / Ingresos
  const RET = formData.monthlyIncome > 0 
    ? (formData.monthlyExpenses + C) / formData.monthlyIncome 
    : 0;

  // Aporte inicial disponible (por defecto 0 si no se proporciona)
  const initialContribution = formData.initialContribution || 0;

  // Valor total de la propiedad = Monto del crédito + Aporte inicial
  const valorMaxInmueble = P + initialContribution;

  return {
    P,
    i,
    n,
    C,
    RCI,
    ARM,
    TP,
    IT,
    RET,
    monthlyIncome: formData.monthlyIncome,
    monthlyExpenses: formData.monthlyExpenses,
    initialContribution,
    valorMaxInmueble,
    amortizationMethod: formData.amortizationMethod,
    // Ubicación y preferencias
    parroquia: formData.parroquia,
    barrio: formData.barrio,
    // Características de la propiedad
    bedrooms: formData.bedrooms,
    bathrooms: formData.bathrooms,
    // Servicios y amenidades cercanas
    parks: formData.parks,
    busStops: formData.busStops,
    healthCenters: formData.healthCenters,
    calculatedAt: new Date().toISOString()
  };
}

/**
 * Guarda los resultados de los KPIs en un archivo JSON
 * Sobrescribe el archivo anterior si existe
 */
export async function saveResultsToJSON(kpisResult: KPIsResult): Promise<void> {
  const resultsDir = path.join(__dirname, '../../data');
  const resultsFile = path.join(resultsDir, 'kpis-results.json');

  try {
    // Crear directorio si no existe
    await fs.mkdir(resultsDir, { recursive: true });

    // Guardar resultados (sobrescribe el archivo anterior)
    await fs.writeFile(
      resultsFile,
      JSON.stringify(kpisResult, null, 2),
      'utf-8'
    );

    console.log(`✅ Resultados guardados en: ${resultsFile}`);
  } catch (error) {
    console.error('Error al guardar resultados:', error);
    throw error;
  }
}

