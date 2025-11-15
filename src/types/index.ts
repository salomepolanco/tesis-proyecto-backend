export interface CreditFormData {
  monthlyIncome: number;        // Ingresos mensuales netos
  monthlyExpenses: number;      // Gastos fijos mensuales
  initialContribution?: number; // Aporte inicial (opcional)
  creditAmount: number;         // P: Monto del crédito
  selectedBank?: string;        // Banco seleccionado (opcional)
  annualInterest: number;       // Tasa de interés anual (%)
  loanTerm: number;             // Plazo en años
  amortizationMethod: 'francesa' | 'alemana'; // Método de amortización
  parroquia?: string;           // Parroquia (opcional)
  barrio?: string;              // Barrio (opcional)
  bedrooms?: number;            // Habitaciones (opcional)
  bathrooms?: number;           // Baños (opcional)
  parks?: number;              // Parques cercanos (opcional)
  busStops?: number;           // Paradas de bus (opcional)
  healthCenters?: number;       // Centros de salud (opcional)
}

export interface KPIsResult {
  // Variables base
  P: number;                    // Monto del crédito
  i: number;                    // Tasa mensual
  n: number;                    // Total de meses
  
  // KPIs calculados
  C: number;                    // Cuota mensual
  RCI: number;                  // Relación cuota-ingreso
  ARM: number;                  // Ahorro residual mensual
  TP: number;                   // Total pagado
  IT: number;                   // Interés total
  RET: number;                  // Ratio de endeudamiento total
  
  // Datos adicionales financieros
  monthlyIncome: number;        // Ingresos netos
  monthlyExpenses: number;      // Gastos fijos
  initialContribution: number;  // Aporte inicial disponible
  valorMaxInmueble: number;     // Valor total de la propiedad (Monto crédito + Aporte inicial)
  amortizationMethod: string;   // Método de amortización
  
  // Ubicación y preferencias
  parroquia?: string;           // Parroquia
  barrio?: string;              // Barrio
  
  // Características de la propiedad
  bedrooms?: number;            // Cantidad de habitaciones
  bathrooms?: number;           // Cantidad de baños
  
  // Servicios y amenidades cercanas
  parks?: number;              // Parques cercanos (en 800m)
  busStops?: number;           // Paradas de bus (en 800m)
  healthCenters?: number;      // Centros de salud (en 800m)
  
  // Timestamp
  calculatedAt: string;         // Fecha y hora del cálculo
}

