if (screen === 'tables' && selectedConnection) {
    return (
      <div>
        <button onClick={() => setScreen('connections')}> &lt;- Back</button>
        <h1>{selectedConnection.name}</h1>
        <h2>Choose a table</h2>
        {tables.map((table) => (
          <button
            key={table}
            onClick={() => {
              setSelectedTable(table)
              setScreen('data')
            }}
            >
              {table}
            </button>
        ))}
      </div>
    )
  }