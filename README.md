# Backend - Análisis Financiero de Créditos

Backend desarrollado en TypeScript con Express para calcular KPIs financieros de créditos hipotecarios.

## Instalación

```bash
npm install
cp .env.example .env
```

Edita `.env` con tus credenciales de Langflow. Ese archivo no se sube a GitHub (está en `.gitignore`).

## Desarrollo

```bash
npm run dev
```

El servidor se ejecutará en `http://localhost:3001`

## Producción

```bash
npm run build
npm start
```

## Endpoints

### POST `/api/calculate-kpis`

Recibe los datos del formulario y calcula los KPIs financieros.

**Body (JSON):**
```json
{
  "monthlyIncome": 2000,
  "monthlyExpenses": 800,
  "initialContribution": 10000,
  "creditAmount": 50000,
  "annualInterest": 8.5,
  "loanTerm": 20,
  "amortizationMethod": "francesa"
}
```

**Respuesta:**
```json
{
  "success": true,
  "kpis": {
    "P": 50000,
    "i": 0.007083333333333333,
    "n": 240,
    "C": 434.23,
    "RCI": 0.217115,
    "ARM": 765.77,
    "TP": 104215.20,
    "IT": 54215.20,
    "RET": 0.617115,
    "monthlyIncome": 2000,
    "monthlyExpenses": 800,
    "initialContribution": 10000,
    "valorMaxInmueble": 60000,
    "amortizationMethod": "francesa",
    "parroquia": "CENTRO HISTÓRICO",
    "barrio": "La Mariscal",
    "bedrooms": 3,
    "bathrooms": 2,
    "parks": 5,
    "busStops": 10,
    "healthCenters": 2,
    "calculatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "KPIs calculados y guardados exitosamente"
}
```

### GET `/health`

Verifica el estado del servidor.

## KPIs Calculados

1. **C (Cuota mensual)**: Pago mensual según método de amortización
2. **RCI (Relación cuota-ingreso)**: C / Ingresos netos
3. **ARM (Ahorro residual mensual)**: Ingresos - (Gastos fijos + C)
4. **TP (Total pagado)**: Suma total de todas las cuotas
5. **IT (Interés total)**: TP - P
6. **RET (Ratio de endeudamiento total)**: (Gastos fijos + C) / Ingresos

## Campos Adicionales

### Datos Financieros
- **initialContribution**: Aporte inicial disponible del cliente
- **valorMaxInmueble**: Valor total de la propiedad (Monto del crédito + Aporte inicial)

### Ubicación y Preferencias
- **parroquia**: Parroquia seleccionada
- **barrio**: Barrio seleccionado

### Características de la Propiedad
- **bedrooms**: Cantidad de habitaciones
- **bathrooms**: Cantidad de baños

### Servicios y Amenidades Cercanas
- **parks**: Cantidad de parques cercanos (en 800m)
- **busStops**: Cantidad de paradas de bus (en 800m)
- **healthCenters**: Cantidad de centros de salud (en 800m)

## Archivos de Resultados

Los resultados se guardan en `data/kpis-results.json` y se sobrescriben cada vez que se realiza un nuevo cálculo.

