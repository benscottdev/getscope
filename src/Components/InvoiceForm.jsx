const InvoiceForm = () => {
  return (
    <div style={{
      padding: '40px',
      maxWidth: '1200px',
      margin: '0 auto'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '32px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#1a202c',
          marginBottom: '16px'
        }}>
          Invoice Form
        </h1>
        <p style={{
          color: '#718096',
          marginBottom: '24px'
        }}>
          Create or edit invoices. This feature is coming soon!
        </p>
      </div>
    </div>
  )
}

export default InvoiceForm
