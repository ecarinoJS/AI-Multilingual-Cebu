import React, { useState, useRef, useEffect } from "react";
import { Mic, Send, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

interface Message {
  type: "user" | "ai";
  content: string;
}

interface VoiceChatProps {
  userLocation?: { lat: number; lng: number } | null;
}

const VoiceChat = ({ userLocation = null }: VoiceChatProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      type: "ai",
      content:
        "Hello! I'm your Cebu AI Tourism Guide. How can I help you today?",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if ("webkitSpeechRecognition" in window) {
      recognitionRef.current = new (window as any).webkitSpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang =
        currentLanguage === "en"
          ? "en-US"
          : currentLanguage === "fil"
            ? "fil-PH"
            : "ceb-PH";

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [currentLanguage]);

  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = { type: "user", content: inputText };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Import API service dynamically to avoid circular dependencies
      const { apiService } = await import("../services/api");

      const response = await apiService.sendChatMessage({
        message: inputText,
        language: currentLanguage,
        location: userLocation || undefined,
      });

      const aiMessage = { type: "ai", content: response.response };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = {
        type: "ai",
        content:
          "I'm sorry, I'm having trouble connecting to the server right now. Please check your internet connection and try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setInputText("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] bg-gray-50">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.type === "ai" && (
              <Avatar className="h-8 w-8 mr-2">
                <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=cebu-ai" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
            )}
            <Card
              className={`max-w-xs lg:max-w-md px-4 py-2 ${
                message.type === "user"
                  ? "bg-blue-500 text-white"
                  : "bg-white text-gray-800"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </Card>
            {message.type === "user" && (
              <Avatar className="h-8 w-8 ml-2">
                <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=user" />
                <AvatarFallback>You</AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <Avatar className="h-8 w-8 mr-2">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=cebu-ai" />
              <AvatarFallback>AI</AvatarFallback>
            </Avatar>
            <Card className="bg-white text-gray-800 px-4 py-2 flex items-center">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              <p>Thinking...</p>
            </Card>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t bg-white">
        <div className="flex space-x-2">
          <Input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me about Cebu tourism..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={startListening}
                  disabled={isListening || isLoading}
                  variant={isListening ? "destructive" : "outline"}
                  className="rounded-full"
                >
                  <Mic className={isListening ? "animate-pulse" : ""} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Voice input</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button
            onClick={sendMessage}
            disabled={isLoading || !inputText.trim()}
            className="bg-blue-500 hover:bg-blue-600"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        {userLocation && (
          <div className="mt-2 text-xs text-gray-500 flex items-center">
            <span className="mr-1">📍</span>
            <span>
              Using your location: {userLocation.lat.toFixed(4)},{" "}
              {userLocation.lng.toFixed(4)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceChat;
