#pragma once

#include "CoreMinimal.h"
#include "CommonActivatableWidget.h"
#include "HarborPauseWidget.generated.h"

class UCommonButtonBase;

DECLARE_DYNAMIC_MULTICAST_DELEGATE(FHarborResumeRequested);

// Implements docs/unreal-contract.md; the host owns pause state and stack routing.
UCLASS(Abstract)
class HARBOR_API UHarborPauseWidget : public UCommonActivatableWidget {
 GENERATED_BODY()
public:
 UPROPERTY(BlueprintAssignable, Category="Harbor|UI")
 FHarborResumeRequested OnResumeRequested;

protected:
 virtual void NativeConstruct() override;
 virtual void NativeDestruct() override;
 virtual void NativeOnActivated() override;
 virtual UWidget* NativeGetDesiredFocusTarget() const override;

 UPROPERTY(meta=(BindWidget))
 TObjectPtr<UCommonButtonBase> ResumeButton;

private:
 void HandleResumeClicked();
 FDelegateHandle ResumeClickedHandle;
};
