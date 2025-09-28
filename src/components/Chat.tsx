import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Users, MessageCircle } from "lucide-react";
import { useUserStore } from "@/lib/store";

interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: number;
  type?: 'normal' | 'system' | 'highlight';
}

interface ChatProps {
  gameId: string;
  className?: string;
}

export function Chat({ gameId, className }: ChatProps) {
  const { user } = useUserStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isConnected, setIsConnected] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Simulate chat messages
  useEffect(() => {
    const initialMessages: ChatMessage[] = [
      {
        id: '1',
        userId: 'system',
        username: 'System',
        message: 'Welcome to the game room! 🏈',
        timestamp: Date.now() - 300000,
        type: 'system'
      },
      {
        id: '2',
        userId: 'user1',
        username: 'SportsFan42',
        message: 'This is going to be a great game!',
        timestamp: Date.now() - 240000,
      },
      {
        id: '3',
        userId: 'user2',
        username: 'PredictorPro',
        message: 'I think the next play will be a pass',
        timestamp: Date.now() - 180000,
      },
      {
        id: '4',
        userId: 'user3',
        username: 'GameMaster',
        message: 'Touchdown! 🎉',
        timestamp: Date.now() - 120000,
        type: 'highlight'
      },
      {
        id: '5',
        userId: 'user1',
        username: 'SportsFan42',
        message: 'What a play!',
        timestamp: Date.now() - 60000,
      }
    ];

    setMessages(initialMessages);

    // Simulate new messages
    const interval = setInterval(() => {
      const randomMessages = [
        'Great play!',
        'I called that one!',
        'What do you think about the next play?',
        'This game is intense!',
        'Go team! 🏈',
        'That was close!',
        'I have a feeling about this drive...',
        'Amazing catch!',
        'The momentum is shifting!',
        'This is why I love football!'
      ];

      const randomUsers = [
        { id: 'user4', username: 'FootballFan' },
        { id: 'user5', username: 'PredictorKing' },
        { id: 'user6', username: 'GameWatcher' },
        { id: 'user7', username: 'SportsAnalyst' },
        { id: 'user8', username: 'TeamSupporter' }
      ];

      if (Math.random() > 0.7) {
        const randomUser = randomUsers[Math.floor(Math.random() * randomUsers.length)];
        const randomMessage = randomMessages[Math.floor(Math.random() * randomMessages.length)];
        
        const newMsg: ChatMessage = {
          id: `msg_${Date.now()}`,
          userId: randomUser.id,
          username: randomUser.username,
          message: randomMessage,
          timestamp: Date.now(),
        };

        setMessages(prev => [...prev, newMsg]);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [gameId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;

    const message: ChatMessage = {
      id: `msg_${Date.now()}`,
      userId: user.id,
      username: user.displayName,
      message: newMessage.trim(),
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, message]);
    setNewMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getMessageTypeStyles = (type?: string) => {
    switch (type) {
      case 'system':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'highlight':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-card border-border';
    }
  };

  return (
    <Card className={`p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-primary" />
          <h3 className="font-bold text-lg">Game Chat</h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={isConnected ? "default" : "destructive"} className="text-xs">
            {isConnected ? "Live" : "Offline"}
          </Badge>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{Math.floor(Math.random() * 50) + 20}</span>
          </div>
        </div>
      </div>

      <ScrollArea className="h-48 md:h-64 mb-4 mobile-chat" ref={scrollAreaRef}>
        <div className="space-y-3 pr-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-3 rounded-lg border ${getMessageTypeStyles(msg.type)} ${
                msg.userId === user?.id ? 'ml-8' : 'mr-8'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm">
                  {msg.username}
                  {msg.userId === user?.id && (
                    <Badge variant="outline" className="ml-2 text-xs">You</Badge>
                  )}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatTime(msg.timestamp)}
                </span>
              </div>
              <p className="text-sm">{msg.message}</p>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="flex gap-2">
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          className="flex-1"
          disabled={!user}
        />
        <Button
          onClick={handleSendMessage}
          disabled={!newMessage.trim() || !user}
          className="button-glow hover-lift"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {!user && (
        <div className="text-center text-sm text-muted-foreground mt-2">
          Sign in to join the chat
        </div>
      )}
    </Card>
  );
}
