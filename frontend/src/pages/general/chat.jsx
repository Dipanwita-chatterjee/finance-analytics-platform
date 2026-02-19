import React, { useEffect, useState } from "react";
import axios from "../../api/axios";
import "../../themes/chat.css";

const ChatPage = () => {
  const [currentNode, setCurrentNode] = useState("start");
  const [chatHistory, setChatHistory] = useState([]);
  const [options, setOptions] = useState([]);

  useEffect(() => {
    fetchNode("start");
  }, []);

  const fetchNode = async (nodeId) => {
    try {
      const res = await axios.post("/ai/chat", { nodeId });

      const botMessage = {
        type: "bot",
        text: res.data.message
      };

      setChatHistory((prev) => [...prev, botMessage]);
      setOptions(res.data.options || []);
      setCurrentNode(nodeId);
    } catch (err) {
      console.error("Chat error:", err);
    }
  };

  const handleOptionClick = (option) => {
    const userMessage = {
      type: "user",
      text: option.text
    };

    setChatHistory((prev) => [...prev, userMessage]);
    fetchNode(option.next);
  };

  return (
    <div className="chat-container">
      <div className="chat-card">

        <div className="chat-header">
          🤖 Finance AI Assistant
          <span className="ai-badge">Smart Mode</span>
        </div>

        <div className="chat-body">
          {chatHistory.map((msg, index) => (
            <div
              key={index}
              className={`chat-message ${msg.type}`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        {options.length > 0 && (
          <div className="chat-options">
            {options.map((opt, index) => (
              <button
                key={index}
                className="chat-option-btn"
                onClick={() => handleOptionClick(opt)}
              >
                {opt.text}
              </button>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default ChatPage;
