#pragma once

#include "CoreMinimal.h"
#include "Abilities/GameplayAbility.h"
#include "HarborEnergyAbility.generated.h"

// Synchronous cost-only ability required by docs/unreal-contract.md.
UCLASS()
class HARBOR_API UHarborEnergyAbility : public UGameplayAbility
{
    GENERATED_BODY()

public:
    UHarborEnergyAbility();

    virtual void ActivateAbility(const FGameplayAbilitySpecHandle Handle,
        const FGameplayAbilityActorInfo* ActorInfo,
        const FGameplayAbilityActivationInfo ActivationInfo,
        const FGameplayEventData* TriggerEventData) override;
};
