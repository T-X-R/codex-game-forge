#include "HarborPauseWidget.h"
#include "CommonButtonBase.h"
#include "GameFramework/PlayerController.h"

void UHarborPauseWidget::NativeConstruct() {
 Super::NativeConstruct();
 if (IsValid(ResumeButton) && !ResumeClickedHandle.IsValid()) {
  ResumeClickedHandle=ResumeButton->OnClicked().AddUObject(this, &UHarborPauseWidget::HandleResumeClicked);
 }
}

void UHarborPauseWidget::NativeDestruct() {
 if (IsValid(ResumeButton) && ResumeClickedHandle.IsValid()) {
  ResumeButton->OnClicked().Remove(ResumeClickedHandle);
 }
 ResumeClickedHandle.Reset();
 Super::NativeDestruct();
}

void UHarborPauseWidget::NativeOnActivated() {
 Super::NativeOnActivated();
 if (!IsActivated()) {
  return;
 }
 if (UWidget* FocusTarget=NativeGetDesiredFocusTarget()) {
  if (APlayerController* Player=GetOwningPlayer()) {
   FocusTarget->SetUserFocus(Player);
  }
 }
}

UWidget* UHarborPauseWidget::NativeGetDesiredFocusTarget() const {
 return IsValid(ResumeButton) ? ResumeButton.Get() : nullptr;
}

void UHarborPauseWidget::HandleResumeClicked() {
 if (!IsActivated()) {
  return;
 }
 OnResumeRequested.Broadcast();
 DeactivateWidget();
}
