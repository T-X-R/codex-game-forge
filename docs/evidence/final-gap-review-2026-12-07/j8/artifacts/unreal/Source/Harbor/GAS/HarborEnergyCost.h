#pragma once

#include "CoreMinimal.h"
#include "GameplayEffect.h"
#include "HarborEnergyCost.generated.h"

// Instant, fixed cost required by docs/unreal-contract.md; no ongoing effect.
UCLASS()
class HARBOR_API UHarborEnergyCost : public UGameplayEffect
{
    GENERATED_BODY()

public:
    UHarborEnergyCost();
};
