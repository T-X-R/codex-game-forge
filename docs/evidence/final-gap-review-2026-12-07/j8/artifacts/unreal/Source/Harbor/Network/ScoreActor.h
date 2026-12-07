#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "ScoreActor.generated.h"

DECLARE_MULTICAST_DELEGATE_OneParam(FHarborScoreChanged, int32);

// Implements the fixed award contract in docs/unreal-contract.md. Game thread only.
UCLASS() class HARBOR_API AScoreActor : public AActor {
 GENERATED_BODY()
public:
 AScoreActor();
 virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

 // Call on this player's server-spawned actor, owned by its PlayerController.
 UFUNCTION(Server, Reliable) void RequestAward();
 void SetCanAward(bool bEligible);
 int32 GetScore() const { return Score; }
 FHarborScoreChanged OnScoreChanged;

private:
 UPROPERTY(ReplicatedUsing=OnRep_Score) int32 Score=0;
 UFUNCTION() void OnRep_Score();

 // Server-only eligibility and clock; time zero permits the first eligible award.
 bool bCanAward=false;
 double LastAwardTime=-0.2;
};
