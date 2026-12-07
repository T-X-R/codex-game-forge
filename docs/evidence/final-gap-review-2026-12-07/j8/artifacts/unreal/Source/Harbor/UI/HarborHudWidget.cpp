#include "HarborHudWidget.h"
#include "HarborHudModel.h"
#include "Components/TextBlock.h"

void UHarborHudWidget::SetModel(UHarborHudModel* NewModel) {
 UnbindModel();
 Model=IsValid(NewModel) ? NewModel : nullptr;
 BindModel();
 RenderSnapshot();
}

void UHarborHudWidget::NativeConstruct() {
 Super::NativeConstruct();
 bConstructed=true;
 BindModel();
 RenderSnapshot();
}

void UHarborHudWidget::NativeDestruct() {
 bConstructed=false;
 UnbindModel();
 Super::NativeDestruct();
}

void UHarborHudWidget::BindModel() {
 if (bConstructed && IsValid(Model) && !ModelChangedHandle.IsValid()) {
  ModelChangedHandle=Model->Changed.AddUObject(this, &UHarborHudWidget::RenderSnapshot);
 }
}

void UHarborHudWidget::UnbindModel() {
 if (IsValid(Model) && ModelChangedHandle.IsValid()) {
  Model->Changed.Remove(ModelChangedHandle);
 }
 ModelChangedHandle.Reset();
}

void UHarborHudWidget::RenderSnapshot() {
 if (!bConstructed || !IsValid(Model)) {
  return;
 }
 if (IsValid(HealthText)) {
  HealthText->SetText(FText::Format(NSLOCTEXT("HarborHUD", "Health", "Health: {0}"), FText::AsNumber(Model->Health)));
 }
 if (IsValid(ScoreText)) {
  ScoreText->SetText(FText::Format(NSLOCTEXT("HarborHUD", "Score", "Score: {0}"), FText::AsNumber(Model->Score)));
 }
}
