#include "HarborEnergyAbility.h"

#include "HarborEnergyCost.h"

UHarborEnergyAbility::UHarborEnergyAbility()
{
    InstancingPolicy = EGameplayAbilityInstancingPolicy::InstancedPerActor;
    NetExecutionPolicy = EGameplayAbilityNetExecutionPolicy::LocalPredicted;
    CostGameplayEffectClass = UHarborEnergyCost::StaticClass();
    CooldownGameplayEffectClass = nullptr;
}

void UHarborEnergyAbility::ActivateAbility(const FGameplayAbilitySpecHandle Handle,
    const FGameplayAbilityActorInfo* ActorInfo,
    const FGameplayAbilityActivationInfo ActivationInfo,
    const FGameplayEventData* TriggerEventData)
{
    // Inherited CanActivateAbility/CheckCost validates the configured GE cost;
    // CommitAbility rechecks eligibility and applies that cost exactly once.
    if (!CommitAbility(Handle, ActorInfo, ActivationInfo))
    {
        EndAbility(Handle, ActorInfo, ActivationInfo, true, true);
        return;
    }

    // No tasks, callbacks, targets or separate gameplay effect are owned here.
    // Inherited CancelAbility/EndAbility retain normal GAS cleanup.
    EndAbility(Handle, ActorInfo, ActivationInfo, true, false);
}
