import React from "react";
import { NeoNatureNote } from "@/components/calculators/NeoNatureResultPrimitives";

const BMRInfoSection: React.FC = () => {
  return (
    <NeoNatureNote
      title="About BMR and Caloric Needs"
      tone="category"
      categoryId="metabolism"
    >
      BMR is just your baseline caloric need. Your Total Daily Energy Expenditure (TDEE) includes additional calories burned through daily activities and exercise. For weight maintenance, you need to consume calories equal to your TDEE. For weight loss, consume fewer calories than your TDEE; for weight gain, consume more.
    </NeoNatureNote>
  );
};

export default BMRInfoSection;
