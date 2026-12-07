#pragma once

#include "CoreMinimal.h"
#include "AttributeSet.h"
#include "AbilitySystemComponent.h"
#include "HarborAttributeSet.generated.h"

// Fixed vital ranges and defaults implement docs/unreal-contract.md.
UCLASS()
class HARBOR_API UHarborAttributeSet : public UAttributeSet
{
    GENERATED_BODY()

public:
    UHarborAttributeSet();

    GAMEPLAYATTRIBUTE_PROPERTY_GETTER(UHarborAttributeSet, Health)
    GAMEPLAYATTRIBUTE_VALUE_GETTER(Health)
    GAMEPLAYATTRIBUTE_VALUE_SETTER(Health)
    GAMEPLAYATTRIBUTE_VALUE_INITTER(Health)

    GAMEPLAYATTRIBUTE_PROPERTY_GETTER(UHarborAttributeSet, Energy)
    GAMEPLAYATTRIBUTE_VALUE_GETTER(Energy)
    GAMEPLAYATTRIBUTE_VALUE_SETTER(Energy)
    GAMEPLAYATTRIBUTE_VALUE_INITTER(Energy)

    virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;
    virtual void PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue) override;
    virtual void PreAttributeBaseChange(const FGameplayAttribute& Attribute, float& NewValue) const override;
    virtual void PostGameplayEffectExecute(const FGameplayEffectModCallbackData& Data) override;

protected:
    UPROPERTY(BlueprintReadOnly, ReplicatedUsing = OnRep_Health, Category = "Harbor|Attributes")
    FGameplayAttributeData Health;

    UPROPERTY(BlueprintReadOnly, ReplicatedUsing = OnRep_Energy, Category = "Harbor|Attributes")
    FGameplayAttributeData Energy;

    UFUNCTION()
    void OnRep_Health(const FGameplayAttributeData& OldHealth);

    UFUNCTION()
    void OnRep_Energy(const FGameplayAttributeData& OldEnergy);
};
