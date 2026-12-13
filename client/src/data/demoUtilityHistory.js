const series = (values) => values.map((usage, index) => ({ date: `Day ${index + 1}`, usage }))

export const demoUtilityHistory = {
  water: {
    personal: series([590, 615, 580, 630, 605, 640, 620]),
    trend: series([720, 690, 710, 675, 660, 680, 645]),
  },
  electricity: {
    personal: series([7.6, 8.1, 7.8, 8.4, 8.0, 8.7, 8.2]),
    trend: series([9.5, 9.1, 9.4, 8.9, 8.7, 8.5, 8.2]),
  },
}
