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
      resolutionScope: { plays: 1 },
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
      <DialogContent className="max-w-md">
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

        {/* Preview */}
        <Card className="p-3 bg-secondary/50">
          <div className="text-sm font-medium mb-1">Preview</div>
          <div className="text-sm text-muted-foreground">
            {descriptor || 'Enter description'} 
            {marketType === 'HIGHER_LOWER' && threshold > 0 && ` (${threshold})`}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Locks in {lockSeconds}s • 10 PlayCoins minimum
          </div>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={handleCreate} 
            disabled={!descriptor.trim()}
            className="flex-1 gradient-primary"
          >
            Create Prop
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}