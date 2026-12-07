#include "ScoreActor.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "Net/UnrealNetwork.h"

AScoreActor::AScoreActor() { bReplicates=true; }

void AScoreActor::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const {
 Super::GetLifetimeReplicatedProps(OutLifetimeProps);
 DOREPLIFETIME_CONDITION(AScoreActor, Score, COND_OwnerOnly);
}

void AScoreActor::SetCanAward(bool bEligible) {
 if (HasAuthority()) {
  bCanAward=bEligible;
 }
}

void AScoreActor::RequestAward_Implementation() {
 // Remote caller identity is enforced by the engine's owning-connection RPC route.
 // Require the server integration's direct PlayerController owner as well.
 if (!HasAuthority() || !IsValid(Cast<APlayerController>(GetOwner())) || !bCanAward || Score>999998) {
  return;
 }

 const UWorld* World=GetWorld();
 if (!World) {
  return;
 }
 const double Now=World->GetTimeSeconds();
 if (Now-LastAwardTime<0.2) {
  return;
 }

 LastAwardTime=Now;
 Score+=2;
 // Server writes do not automatically invoke a client RepNotify.
 OnScoreChanged.Broadcast(Score);
}

void AScoreActor::OnRep_Score() {
 OnScoreChanged.Broadcast(Score);
}
