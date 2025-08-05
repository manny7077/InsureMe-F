import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import JoinPolicyDialog from "@/components/JoinPolicyDialog";


export default function PolicyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);


  useEffect(() => {
  async function fetchPolicyData() {
    try {
      const [policyRes, myPoliciesRes] = await Promise.all([
        api.get(`policies/${id}/`),
        api.get("my-policies/"),
      ]);

      setPolicy(policyRes.data);

      // Check if current policy ID exists in user's joined policies
      const joinedIds = myPoliciesRes.data.map((sub) => sub.policy_id);
      setJoined(joinedIds.includes(Number(id)));

    } catch (err) {
      console.error("Failed to fetch policy or subscriptions:", err);
    } finally {
      setLoading(false);
    }
  }

  fetchPolicyData();
}, [id]);

  if (loading) {
    return (
      <div className="p-6">
        <Skeleton className="h-6 w-1/3 mb-4" />
        <Skeleton className="h-4 w-2/3 mb-2" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-4/5 mb-2" />
      </div>
    );
  }

  if (!policy) {
    return <div className="p-6 text-red-500">Policy not found.</div>;
  }
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <Button
        variant="ghost"
        size="sm"
        className="flex items-center gap-2 text-sm"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={16} />
        Back to Policies
      </Button>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">{policy.name}</CardTitle>
          <p className="text-muted-foreground text-sm mt-1">
            Provided by <strong>{policy.company}</strong> — Category:{" "}
            <span className="italic">{policy.category || "N/A"}</span>
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-base leading-relaxed text-muted-foreground">
            {policy.description}
          </p>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-foreground">Coverage Amount:</span>{" "}
              GHS {policy.coverage_amount}
            </div>

            <div>
              <span className="font-medium text-foreground">Premium Plan:</span>{" "}
              GHS {policy.premium}
            </div>
            <div>
              <span className="font-medium text-foreground">Regular Plan:</span>{" "}
              GHS {policy.regular}
            </div>
          </div>
    {!joined ? (
      <JoinPolicyDialog 
      policyId={policy.id} 
      policyName={policy.name} 
      premium={policy.premium}
      regular={policy.regular} 
      onJoinSuccess={() => setJoined(true)}
      />
) : (
  <Button variant="outline" className="cursor-pointer" disabled>
    Already Joined
  </Button>
)}
        </CardContent>
      </Card>
    </div>
  );
}
