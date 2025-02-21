import React, { useState, useEffect } from 'react';
import '../assets/phonebook.css'; // Ensure this file exists and styles are applied

function Phonebook2() {
  const [collections, setCollections] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/collections")
      .then((response) => response.json())
      .then(data => setCollections(data.results)) // Access "results" array
      .catch(error => console.error("Error fetching collections:", error));
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#333' }}>Phonebook2</h1>
      {collections.length === 0 ? (
        <p>Loading...</p>
      ) : (
        <div>
          {collections.map((collection) => (
            <div key={collection.id} style={{ border: '1px solid #ddd', padding: '10px', marginBottom: '10px' }}>
              <h3>{collection.metadata.name_en} ({collection.metadata.name_th})</h3>
              <p>{collection.metadata.description}</p>
              
              <h4>Groups:</h4>
              <ul style={{ paddingLeft: '20px' }}>
                {collection.Groups.map(group => (
                  <li key={group.id}>
                    {group.name} ({group.metadata.name_th})
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Phonebook2;