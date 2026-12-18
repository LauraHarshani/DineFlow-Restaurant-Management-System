
export const SUPPLIER_STORAGE_KEY = 'dineflow-suppliers-v1'

export const INITIAL_SUPPLIERS = [
  {
    id: 'SUP-001',
    companyName: 'City Food Wholesalers',
    contactPerson: 'Kasun Perera',
    phone: '0771234567',
    email: 'cityfood@example.com',
    address: 'No. 125, Main Street, Colombo 11',
    categories: ['Grains & Dry', 'Dairy'],
    paymentTerms: 'Net 30 Days',
    status: 'Active',
    notes: 'Main supplier for dry goods and dairy products.',
  },
  {
    id: 'SUP-002',
    companyName: 'Fresh Farm Suppliers',
    contactPerson: 'Nimali Fernando',
    phone: '0712345678',
    email: 'freshfarm@example.com',
    address: 'No. 42, Market Road, Kandy',
    categories: ['Produce', 'Meat & Poultry', 'Dairy'],
    paymentTerms: 'Net 15 Days',
    status: 'Active',
    notes: 'Supplies fresh vegetables, meat and dairy products.',
  },
  {
    id: 'SUP-003',
    companyName: 'Ocean Fresh Distributors',
    contactPerson: 'Ruwan Silva',
    phone: '0763456789',
    email: 'oceanfresh@example.com',
    address: 'No. 18, Beach Road, Negombo',
    categories: ['Seafood'],
    paymentTerms: 'Cash on Delivery',
    status: 'Active',
    notes: 'Seafood supplier.',
  },
  {
    id: 'SUP-004',
    companyName: 'Prime Beverage Suppliers',
    contactPerson: 'Tharushi Jayawardena',
    phone: '0754567890',
    email: 'primebev@example.com',
    address: 'No. 67, Station Road, Gampaha',
    categories: ['Beverages'],
    paymentTerms: 'Net 30 Days',
    status: 'Active',
    notes: 'Supplies bottled beverages and drinks.',
  },
]

export function readSuppliers() {
  try {
    const saved = localStorage.getItem(SUPPLIER_STORAGE_KEY)

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Could not read supplier data:', error)
  }

  return INITIAL_SUPPLIERS
}

export function saveSuppliers(suppliers) {
  try {
    localStorage.setItem(
      SUPPLIER_STORAGE_KEY,
      JSON.stringify(suppliers)
    )
  } catch (error) {
    console.error('Could not save supplier data:', error)
  }
}

export function generateSupplierId(suppliers) {
  const numbers = suppliers
    .map((supplier) =>
      Number(supplier.id.replace('SUP-', ''))
    )
    .filter(Number.isFinite)

  const nextNumber =
    Math.max(0, ...numbers) + 1

  return `SUP-${String(nextNumber).padStart(3, '0')}`
}
