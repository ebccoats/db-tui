if (screen === 'connections') {
    return (
      <div>
        <h1>Choose a database</h1>
      {connections.map((conn) => (
        <button
          key={conn.id}
          onClick={() => {
            setSelectedConnection(conn)
            setScreen('tables')
          }}
          >
            {conn.name}
          </button>
      ))}
      </div>
    )
  }