export function searchOriginState(location) {
  return {
    breadcrumbOrigen: {
      label: 'Búsqueda',
      to: `${location.pathname}${location.search}`,
    },
  }
}
