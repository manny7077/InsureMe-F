import { useState, useRef } from "react"; // ✅ useRef added
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import api from "@/lib/api";
import { toast } from "sonner";
import { useUser } from "@/context/UserContext";


export default function JoinPolicyDialog({ policyId, policyName, premium, regular,onJoinSuccess }) {
  const [plan, setPlan] = useState("Regular");
  const [duration, setDuration] = useState("");
  const [momo, setMomo] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const closeRef = useRef(null); 

  const handleJoin = async () => {
    if (!duration || !momo) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      await api.post("join-policy/", {
        policy_id: policyId,
        plan_type: plan,
        duration: duration,
        momo_number: momo,
      });

    toast.success("Successfully joined policy!");
    onJoinSuccess?.();
    setTimeout(() => closeRef.current?.click(), 300);

    } catch (err) {
      console.error(err);
      toast.error("Failed to join policy.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-fit cursor-pointer">Join Policy</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Join {policyName}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            {user && (
              <div className="grid gap-2">
                <Label>Joining as</Label>
                <Input value={user.name || `${user.first_name} ${user.last_name}`} disabled />
              </div>
            )}

            <Label htmlFor="plan">Plan Type</Label>
            <Select onValueChange={setPlan} defaultValue="Regular">
              <SelectTrigger id="plan">
                <SelectValue placeholder="Select a plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Regular">Regular - GHS {regular}</SelectItem>
                <SelectItem value="Premium">Premium - GHS {premium}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="duration">Duration (in months)</Label>
            <Input
              id="duration"
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 6"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="momo">MoMo Number</Label>
            <Input
              id="momo"
              type="tel"
              value={momo}
              onChange={(e) => setMomo(e.target.value)}
              placeholder="e.g. 024XXXXXXX"
              required
            />
          </div>
        </div>

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          {/* Hidden close for programmatic use */}
          <DialogClose asChild>
            <button ref={closeRef} className="hidden" />
          </DialogClose>
          <Button onClick={handleJoin} disabled={loading}>
            {loading ? "Joining..." : "Confirm Join"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
