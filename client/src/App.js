import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

const socket = io('http://localhost:5000'); // Connect to the backend server

function App() {
  const [messages, setMessages] = useState([]); // Store received messages
  const [message, setMessage] = useState('');   // Message being typed
  const [username, setUsername] = useState(''); // Current user
  const [room, setRoom] = useState('general');  // Room to join
  const messagesEndRef = useRef(null);          // For auto-scrolling

  useEffect(() => {
    // Listen for messages from server
    socket.on('message', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    // Cleanup on component unmount
    return () => {
      socket.off('message');
    };
  }, []);

  useEffect(() => {
    // Scroll to the bottom when new message arrives
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle room joining
  const joinRoom = (e) => {
    e.preventDefault();
    if (username && room) {
      socket.emit('join', room); // Notify server to join a specific room
    }
  };

  // Send a message to server
  const sendMessage = (e) => {
    e.preventDefault();
    if (message && username) {
      socket.emit('message', {
        room,
        user: username,
        text: message
      });
      setMessage(''); // Clear input box after sending
    }
  };

  return (
    <div className="App">
      <div className="chat-container">
        <div className="chat-header">
          <h1>Real-Time Chat</h1>
          <form onSubmit={joinRoom} className="join-form">
            {/* Username Input */}
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            {/* Room Input */}
            <input
              type="text"
              placeholder="Enter room name"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              required
            />
            <button type="submit">Join Room</button>
          </form>
        </div>

        <div className="messages-container">
          {/* Render messages */}
          {messages.map((msg, index) => (
            <div key={index} className="message">
              <strong>{msg.user}: </strong>
              {msg.text}
              <span className="timestamp">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Message input form */}
        <form onSubmit={sendMessage} className="message-form">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            disabled={!username}
          />
          <button type="submit" disabled={!username || !message}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
