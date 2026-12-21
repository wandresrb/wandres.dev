Chart(ventas) { v in
    BarMark(x: .value("Mes", v.mes, unit: .month),
            y: .value("Ingresos", v.ingresos))
}
.chartYScale(domain: 0...50_000)
.chartXAxis {
    AxisMarks(values: .stride(by: .month)) { valor in
        AxisGridLine()
        AxisTick()
        AxisValueLabel(format: .dateTime.month(.narrow))
    }
}
.chartYAxis {
    AxisMarks(position: .leading) { valor in
        AxisGridLine()
        AxisValueLabel {
            if let n = valor.as(Double.self) {
                Text(n, format: .number.notation(.compactName))
            }
        }
    }
}
.chartLegend(position: .bottom, alignment: .leading, spacing: 8)
