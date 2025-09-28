import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { usePropStore, useUserStore, useMomentStore } from "@/lib/store";
import type { MarketType } from "@/types";

interface CreatePropModalProps {
  gameId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePropModal({ gameId, open, onOpenChange }: CreatePropModalProps) {
  const { createProp } = usePropStore();
  const { user } = useUserStore();
  const { addMoment } = useMomentStore();
  
  const [marketType, setMarketType] = useState<MarketType>('BINARY');
  const [descriptor, setDescriptor] = useState('');
  const [threshold, setThreshold] = useState<number>(0);
  const [lockSeconds, setLockSeconds] = useState(30);
  const [sideA, setSideA] = useState('');
  const [sideB, setSideB] = useState('');
  const [stakePerJoin, setStakePerJoin] = useState(10);
  const [maxParticipants, setMaxParticipants] = useState(50);
  const [autoLockOnSnap, setAutoLockOnSnap] = useState(true);
  const [resolutionPlays, setResolutionPlays] = useState(1);

  const handleCreate = () => {
    if (!user || !descriptor.trim()) return;

    const sides = marketType === 'BINARY' 
      ? [
          { id: 'A', label: sideA || 'Option A', totalStake: 0, participants: [] },
          { id: 'B', label: sideB || 'Option B', totalStake: 0, participants: [] },
        ]
      : [
          { id: 'OVER', label: `Over ${threshold}`, totalStake: 0, participants: [] },
          { id: 'UNDER', label: `Under ${threshold}`, totalStake: 0, participants: [] },
        ];

    const prop = {
      gameId,
      creatorId: user.id,
      marketType,
      descriptor: descriptor.trim(),
      threshold: marketType === 'HIGHER_LOWER' ? threshold : undefined,
      sides,
      lockAt: Date.now() + (lockSeconds * 1000),
      status: 'open' as const,
      resolutionScope: { plays: resolutionPlays },
    };

    createProp(prop);
    
    addMoment({
      kind: 'PROP_CREATED',
      propId: `prop_${Date.now()}`,
      ts: Date.now(),
    });

    // Reset form
    setDescriptor('');
    setThreshold(0);
    setSideA('');
    setSideB('');
    onOpenChange(false);
  };

  const presets = {
    binary: [
      { desc: 'Next play: Pass or Run?', sideA: 'Pass', sideB: 'Run' },
      { desc: 'Next play: First down?', sideA: 'Yes', sideB: 'No' },
      { desc: 'Next play: Touchdown?', sideA: 'Yes', sideB: 'No' },
    ],
    higherLower: [
      { desc: 'Next play yards', threshold: 4.5 },
      { desc: 'Next play yards', threshold: 6.5 },
      { desc: 'Next play yards', threshold: 8.5 },
    ],
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md mobile-modal">
        <DialogHeader>
          <DialogTitle>Create Prop</DialogTitle>
        </DialogHeader>

        <Tabs value={marketType} onValueChange={(v) => setMarketType(v as MarketType)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="BINARY">Binary</TabsTrigger>
            <TabsTrigger value="HIGHER_LOWER">Over/Under</TabsTrigger>
          </TabsList>

          <TabsContent value="BINARY" className="space-y-4">
            <div>
              <Label>Quick Presets</Label>
              <div className="grid grid-cols-1 gap-2 mt-2">
                {presets.binary.map((preset, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDescriptor(preset.desc);
                      setSideA(preset.sideA);
                      setSideB(preset.sideB);
                    }}
                  >
                    {preset.desc}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="descriptor">Description</Label>
              <Input
                id="descriptor"
                value={descriptor}
                onChange={(e) => setDescriptor(e.target.value)}
                placeholder="e.g., Next play: Pass or Run?"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="sideA">Option A</Label>
                <Input
                  id="sideA"
                  value={sideA}
                  onChange={(e) => setSideA(e.target.value)}
                  placeholder="Pass"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="sideB">Option B</Label>
                <Input
                  id="sideB"
                  value={sideB}
                  onChange={(e) => setSideB(e.target.value)}
                  placeholder="Run"
                  className="mt-1"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="HIGHER_LOWER" className="space-y-4">
            <div>
              <Label>Quick Presets</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {presets.higherLower.map((preset, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDescriptor(preset.desc);
                      setThreshold(preset.threshold);
                    }}
                  >
                    {preset.threshold}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="descriptor">Description</Label>
              <Input
                id="descriptor"
                value={descriptor}
                onChange={(e) => setDescriptor(e.target.value)}
                placeholder="e.g., Next play yards"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="threshold">Threshold</Label>
              <Input
                id="threshold"
                type="number"
                step="0.5"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value) || 0)}
                placeholder="4.5"
                className="mt-1"
              />
            </div>
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="lockTime">Lock Time</Label>
            <Select value={lockSeconds.toString()} onValueChange={(v) => setLockSeconds(parseInt(v))}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 seconds</SelectItem>
                <SelectItem value="30">30 seconds</SelectItem>
                <SelectItem value="60">1 minute</SelectItem>
                <SelectItem value="120">2 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="stakePerJoin">Stake per Join</Label>
            <Input
              id="stakePerJoin"
              type="number"
              value={stakePerJoin}
              onChange={(e) => setStakePerJoin(parseInt(e.target.value) || 10)}
              placeholder="10"
              className="mt-1"
              min="1"
              max="1000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="maxParticipants">Max Participants</Label>
            <Input
              id="maxParticipants"
              type="number"
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(parseInt(e.target.value) || 50)}
              placeholder="50"
              className="mt-1"
              min="2"
              max="200"
            />
          </div>

          <div>
            <Label htmlFor="resolutionPlays">Resolution Plays</Label>
            <Input
              id="resolutionPlays"
              type="number"
              value={resolutionPlays}
              onChange={(e) => setResolutionPlays(parseInt(e.target.value) || 1)}
              placeholder="1"
              className="mt-1"
              min="1"
              max="5"
            />
          </div>
        </div>

        {/* Preview */}
        <Card className="p-4 bg-gradient-to-r from-secondary/50 to-secondary/30 rounded-xl">
          <div className="text-base font-bold mb-2 text-gradient">Preview</div>
          <div className="text-sm text-muted-foreground mb-2">
            {descriptor || 'Enter description'} 
            {marketType === 'HIGHER_LOWER' && threshold > 0 && ` (${threshold})`}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div>⏱️ Locks in {lockSeconds}s</div>
            <div>💰 {stakePerJoin} PlayCoins per join</div>
            <div>👥 Max {maxParticipants} participants</div>
            <div>🎯 Resolves after {resolutionPlays} play{resolutionPlays > 1 ? 's' : ''}</div>
          </div>
        </Card>

        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)} 
            className="flex-1 hover-lift"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCreate} 
            disabled={!descriptor.trim()}
            className="flex-1 gradient-primary button-glow hover-lift"
          >
            Create Prop
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}