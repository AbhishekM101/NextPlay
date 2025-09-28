import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Users, Zap } from "lucide-react";
import type { Sport } from "@/types";

interface SportSelectionProps {
  onSportSelect: (sport: Sport) => void;
}

const SPORTS = [
  {
    id: 'NFL' as Sport,
    name: 'NFL',
    fullName: 'National Football League',
    description: 'Professional American football',
    icon: Trophy,
    color: 'from-orange-500 to-red-500',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    features: [
      'Next play predictions',
      'Player yardage bets',
      'Touchdown props',
      'Team scoring totals'
    ],
    popular: true
  },
  {
    id: 'NBA' as Sport,
    name: 'NBA',
    fullName: 'National Basketball Association',
    description: 'Professional basketball',
    icon: Trophy,
    color: 'from-blue-500 to-purple-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    features: [
      'Player points/assists',
      'Next shot predictions',
      'Quarter scoring',
      'Three-pointer props'
    ],
    popular: true
  },
  {
    id: 'NCAAF' as Sport,
    name: 'College Football',
    fullName: 'NCAA Football',
    description: 'College American football',
    icon: Trophy,
    color: 'from-green-500 to-teal-500',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    features: [
      'College team props',
      'Player performance',
      'Game totals',
      'Rivalry matchups'
    ],
    popular: false
  }
];

export function SportSelection({ onSportSelect }: SportSelectionProps) {
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
      <div className="max-w-6xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-4">
            NextPlay
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 font-medium mb-2">
            Real-time Sports Predictions
          </p>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Choose your sport and start predicting the next play with friends in real-time
          </p>
        </div>

        {/* Sports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {SPORTS.map((sport) => {
            const Icon = sport.icon;
            const isSelected = selectedSport === sport.id;
            
            return (
              <Card
                key={sport.id}
                className={`relative p-8 cursor-pointer transition-all duration-300 hover:scale-105 ${
                  isSelected 
                    ? `bg-gradient-to-br ${sport.color} text-white shadow-2xl` 
                    : `bg-black/30 backdrop-blur-sm border-white/10 hover:bg-white/5`
                }`}
                onClick={() => setSelectedSport(sport.id)}
              >
                {/* Popular Badge */}
                {sport.popular && (
                  <Badge className="absolute -top-3 -right-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold">
                    <Star className="w-3 h-3 mr-1" />
                    Popular
                  </Badge>
                )}

                {/* Sport Icon */}
                <div className="flex items-center justify-center mb-6">
                  <div className={`p-4 rounded-full ${isSelected ? 'bg-white/20' : sport.bgColor}`}>
                    <Icon className={`w-12 h-12 ${isSelected ? 'text-white' : 'text-gray-300'}`} />
                  </div>
                </div>

                {/* Sport Info */}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">{sport.name}</h3>
                  <p className="text-sm opacity-80 mb-1">{sport.fullName}</p>
                  <p className="text-sm opacity-60">{sport.description}</p>
                </div>

                {/* Features */}
                <div className="space-y-2">
                  {sport.features.map((feature, index) => (
                    <div key={index} className="flex items-center text-sm">
                      <Zap className="w-4 h-4 mr-2 text-yellow-400" />
                      <span className={isSelected ? 'text-white/90' : 'text-gray-400'}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <div className="absolute inset-0 border-2 border-white/50 rounded-lg pointer-events-none">
                    <div className="absolute top-4 right-4">
                      <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                        <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <Button
            onClick={() => selectedSport && onSportSelect(selectedSport)}
            disabled={!selectedSport}
            className={`px-12 py-4 text-lg font-bold rounded-2xl transition-all duration-300 ${
              selectedSport
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-2xl hover:scale-105'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Trophy className="w-6 h-6 mr-3" />
            Continue to {selectedSport || 'Sport'}
          </Button>
          
          {!selectedSport && (
            <p className="text-gray-500 mt-4 text-sm">
              Select a sport to continue
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-16">
          <div className="flex items-center justify-center gap-8 text-gray-500">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span>Social Betting</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              <span>Real-time Updates</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              <span>Win PlayCoins</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
