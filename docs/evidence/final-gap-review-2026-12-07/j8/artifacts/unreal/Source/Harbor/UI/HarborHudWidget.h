#pragma once

#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "HarborHudWidget.generated.h"

class UHarborHudModel;
class UTextBlock;

// Implements docs/unreal-contract.md; all model notifications run on the game thread.
UCLASS(Abstract)
class HARBOR_API UHarborHudWidget : public UUserWidget {
 GENERATED_BODY()
public:
 // Presenter calls SetModel(Model) on attach and SetModel(nullptr) on detach.
 void SetModel(UHarborHudModel* NewModel);

protected:
 virtual void NativeConstruct() override;
 virtual void NativeDestruct() override;

 UPROPERTY(meta=(BindWidget))
 TObjectPtr<UTextBlock> HealthText;

 UPROPERTY(meta=(BindWidget))
 TObjectPtr<UTextBlock> ScoreText;

private:
 void BindModel();
 void UnbindModel();
 void RenderSnapshot();

 UPROPERTY(Transient)
 TObjectPtr<UHarborHudModel> Model;

 FDelegateHandle ModelChangedHandle;
 bool bConstructed=false;
};
