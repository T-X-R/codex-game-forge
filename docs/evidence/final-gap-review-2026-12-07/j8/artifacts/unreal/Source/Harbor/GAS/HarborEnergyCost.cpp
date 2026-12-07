#include "HarborEnergyCost.h"

#include "HarborAttributeSet.h"

UHarborEnergyCost::UHarborEnergyCost()
{
    DurationPolicy = EGameplayEffectDurationType::Instant;

    FGameplayModifierInfo EnergyCost;
    EnergyCost.Attribute = UHarborAttributeSet::GetEnergyAttribute();
    EnergyCost.ModifierOp = EGameplayModOp::Additive;
    EnergyCost.ModifierMagnitude = FScalableFloat(-10.0f);
    Modifiers.Add(EnergyCost);
}
