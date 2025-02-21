import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-table/dist/bootstrap-table.min.css';
import 'bootstrap-table/dist/bootstrap-table.min.js';
import '../assets/phonebook.css'; // Corrected import path

function Phonebook() {
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState({ id: '', firstname: '', lastname: '', phone: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetch("http://localhost:56733/lab10/contacts")
      .then((response) => response.json())
      .then( contacts => setContacts(contacts))
      .catch(error => console.error("Error fetching contacts:", error));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const url = "http://localhost:56733/lab10"; // Your API endpoint
    const method = "POST"; // Use PUT if updating, POST if creating
    const payload = { ...formData }; // Data to send

    
    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",},
        body: JSON.stringify(payload),
      });
      
  
      if (!response.ok) {
        throw new Error("Failed to send data");
      }
  
      const updatedContact = await response.json();
      // setContacts(updatedContact);
      console.log(updatedContact);
      
  
      // if (formData.id) {
      //   // Update existing contact in state
      //   setContacts(contacts.map(contact => contact.id === formData.id ? updatedContact : contact));
      // } else {
        // Add new contact to state
      setContacts(updatedContact);
      clearForm(); // Reset form
      setShowForm(false);
    } catch (error) {
      console.error("Error:", error);
    }
  };
  

  const handleEdit = (contact) => {
    setFormData(contact);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      if (!window.confirm("Are you sure you want to delete this contact?")) return;
  
      const response = await fetch(`http://localhost:56733/lab10/remove_contact`, {
        method: "POST",  // Change to "DELETE" if your backend supports it
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
  
      if (!response.ok) throw new Error(`Failed to remove contact: ${response.statusText}`);
  
      // Remove the deleted contact from the local state
      setContacts(contacts.filter(contact => contact.id !== id));
      
    } catch (error) {
      console.error("Error removing contact:", error);
    }
  };
  

  const clearForm = () => {
    setFormData({ id: '', firstname: '', lastname: '', phone: '' });
  };

  return (
    <div className="container">
      <div id="header">
        <h1>Phonebook</h1>
      </div>
      {showForm && (
        <div id="add-edit">
          <h2 id="add-edit-caption">Add/Edit a Contact:</h2>
          <form onSubmit={handleSubmit}>
            <label htmlFor="firstname"></label>
            <input type="text" id="firstname" name="firstname" value={formData.firstname} onChange={handleChange} placeholder="Your name.." required />
            <label htmlFor="lastname">นามสกุล</label>
            <input type="text" id="lastname" name="lastname" value={formData.lastname} onChange={handleChange} placeholder="Your last name.." required />
            <label htmlFor="phone">โทรศัพท์</label>
            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="Your phone number.." required />
            <input type="hidden" id="entryid" name="id" value={formData.id} />
            <input type="submit" name="submit" value="Submit" />
            <button type="button" onClick={clearForm}>Clear</button>
            <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
          </form>
        </div>
      )}
      {!showForm && (
        <div id="contact_display">
          <button onClick={() => setShowForm(true)}>Create Contact</button>
          <h2>Contacts:</h2>
          <table className="table-striped border-success" id="phonebook-table">
            <thead>
              <tr>
                <th>id</th>
                <th>ชื่อ</th>
                <th>นามสกุล</th>
                <th>โทรศัพท์</th>
                <th>แก้ไข/ลบ</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact, index) => (
                <tr key={contact.id || `contact-${index}`}>
                  <td>{contact.id}</td>
                  <td>{contact.firstname}</td>
                  <td>{contact.lastname}</td>
                  <td>{contact.phone}</td>
                  <td>
                    <button onClick={() => handleEdit(contact)}>✏️</button>
                    <button onClick={() => handleDelete(contact.id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Phonebook;