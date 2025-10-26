"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Music, Check } from 'lucide-react';
import { supabase, POPULAR_CHANTS } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export function ChantSelector() {
  const { user, profile, refreshProfile } = useAuth();
  const [selectedChant, setSelectedChant] = useState(profile?.chant_preference || 'Radhe Radhe');
  const [customChant, setCustomChant] = useState(profile?.custom_chant || '');
  const [isCustom, setIsCustom] = useState(profile?.custom_chant ? true : false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          chant_preference: isCustom ? 'Custom' : selectedChant,
          custom_chant: isCustom ? customChant : null,
        })
        .eq('id', user.id);

      if (error) throw error;

      await refreshProfile();
      toast.success('Chant preference updated!');
    } catch (error: any) {
      toast.error('Failed to update preference: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Music className="h-5 w-5" />
          Choose Your Chant
        </CardTitle>
        <CardDescription>
          Select what you want to chant during your jaap sessions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label>Popular Chants</Label>
          <RadioGroup
            value={isCustom ? 'custom' : selectedChant}
            onValueChange={(value) => {
              if (value === 'custom') {
                setIsCustom(true);
              } else {
                setIsCustom(false);
                setSelectedChant(value);
              }
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              {POPULAR_CHANTS.map((chant) => (
                <div key={chant} className="flex items-center space-x-2">
                  <RadioGroupItem value={chant} id={chant} />
                  <Label
                    htmlFor={chant}
                    className="font-normal cursor-pointer flex-1"
                  >
                    {chant}
                  </Label>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 mt-4">
              <div className="flex items-center space-x-2 mb-3">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom" className="font-medium cursor-pointer">
                  Custom Chant
                </Label>
              </div>
              {isCustom && (
                <Input
                  placeholder="Enter your custom chant..."
                  value={customChant}
                  onChange={(e) => setCustomChant(e.target.value)}
                  className="mt-2"
                />
              )}
            </div>
          </RadioGroup>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            Current: <span className="font-medium text-foreground">
              {profile?.chant_preference === 'Custom' ? profile?.custom_chant : profile?.chant_preference}
            </span>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Check className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Preference'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
