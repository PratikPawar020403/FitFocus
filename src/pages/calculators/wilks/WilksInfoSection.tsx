import React from "react";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const WilksInfoSection = () => {
  return (
    <div className="space-y-6 text-left">
      <div>
        <h3 style={serifFont} className="text-xl font-bold text-[#262A27] mb-2">
          What is the Wilks Coefficient?
        </h3>
        <p className="text-[#4F554D] text-sm leading-relaxed">
          The Wilks Coefficient is a formula used in powerlifting to compare the strength of lifters across different weight classes and genders. It was developed by Robert Wilks for the International Powerlifting Federation (IPF).
        </p>
      </div>

      <div className="border-t border-[#E4DEC9] pt-5">
        <h3 style={serifFont} className="text-xl font-bold text-[#262A27] mb-2">
          How is it calculated?
        </h3>
        <p className="text-[#4F554D] text-sm mb-3 leading-relaxed">
          The Wilks formula calculates a coefficient based on the lifter's body weight and then multiplies it by the weight lifted:
        </p>

        <div className="rounded-xl border border-[#D5DEEC] bg-[#FAF5E4]/80 p-4 mb-4">
          <p className="font-mono text-xs sm:text-sm text-[#223564]">
            Coefficient = 500 / (a + b·W + c·W² + d·W³ + e·W⁴ + f·W⁵)
          </p>
          <p className="font-mono text-xs sm:text-sm text-[#223564] mt-2">
            Wilks Score = Coefficient × Weight Lifted
          </p>
        </div>

        <p className="text-[#4F554D] text-sm mb-3 leading-relaxed">
          Where <span className="font-semibold text-[#262A27]">W</span> is the lifter's body weight (in kilograms), and the constants{" "}
          <span className="font-semibold text-[#262A27]">a, b, c, d, e, f</span> vary by gender:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#CBD8EE] bg-[#F1F5FB] p-4">
            <h4 className="font-semibold mb-2 text-[#223564] text-sm">For Men:</h4>
            <ul className="text-xs space-y-1 font-mono text-[#354B7C]">
              <li>a = -216.0475144</li>
              <li>b = 16.2606339</li>
              <li>c = -0.002388645</li>
              <li>d = -0.00113732</li>
              <li>e = 7.01863×10⁻⁶</li>
              <li>f = -1.291×10⁻⁸</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#E8C8BC] bg-[#FBF0EB] p-4">
            <h4 className="font-semibold mb-2 text-[#782E16] text-sm">For Women:</h4>
            <ul className="text-xs space-y-1 font-mono text-[#8A3B22]">
              <li>a = 594.31747775582</li>
              <li>b = -27.23842536447</li>
              <li>c = 0.82112226871</li>
              <li>d = -0.00930733913</li>
              <li>e = 4.731582×10⁻⁵</li>
              <li>f = -9.054×10⁻⁸</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E4DEC9] pt-5">
        <h3 style={serifFont} className="text-xl font-bold text-[#262A27] mb-2">
          Individual vs. Total Lift
        </h3>
        <p className="text-[#4F554D] text-sm mb-2">
          The Wilks formula can be applied to both individual lifts and total lifts:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4F554D]">
          <li>
            <strong className="text-[#262A27]">Individual Lift:</strong> Calculate the Wilks score for a single lift like bench press, squat, or deadlift.
          </li>
          <li>
            <strong className="text-[#262A27]">Total Lift:</strong> Calculate the Wilks score for the sum of the best squat, bench press, and deadlift attempts.
          </li>
        </ul>
        <p className="text-[#4F554D] text-sm mt-2">
          The same formula applies to both - only the weight value changes.
        </p>
      </div>

      <div className="border-t border-[#E4DEC9] pt-5">
        <h3 style={serifFont} className="text-xl font-bold text-[#262A27] mb-2">
          Interpreting Your Wilks Score
        </h3>
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center">
            <div className="w-24 font-semibold text-[#262A27] tabular-nums">200-300:</div>
            <div className="text-[#4F554D]">Novice lifter</div>
          </div>
          <div className="flex items-center">
            <div className="w-24 font-semibold text-[#262A27] tabular-nums">300-400:</div>
            <div className="text-[#4F554D]">Intermediate lifter</div>
          </div>
          <div className="flex items-center">
            <div className="w-24 font-semibold text-[#262A27] tabular-nums">400-450:</div>
            <div className="text-[#4F554D]">Advanced lifter</div>
          </div>
          <div className="flex items-center">
            <div className="w-24 font-semibold text-[#262A27] tabular-nums">450-500:</div>
            <div className="text-[#4F554D]">Elite lifter</div>
          </div>
          <div className="flex items-center">
            <div className="w-24 font-semibold text-[#262A27] tabular-nums">500+:</div>
            <div className="text-[#4F554D]">World class lifter</div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E4DEC9] pt-5">
        <h3 style={serifFont} className="text-xl font-bold text-[#262A27] mb-2">
          Why Use Wilks?
        </h3>
        <p className="text-[#4F554D] text-sm leading-relaxed">
          The Wilks Coefficient allows fair comparisons between lifters of different body weights. Without this normalization, heavier lifters would generally have an advantage in absolute strength. The Wilks formula levels the playing field for competitive purposes.
        </p>
        <p className="text-[#4F554D] text-sm mt-2">
          Our implementation matches the one used on{" "}
          <a
            href="https://strengthlevel.com/wilks-calculator"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#385393] font-semibold hover:underline"
          >
            Strength Level's Wilks Calculator
          </a>
          .
        </p>
      </div>
    </div>
  );
};

export default WilksInfoSection;
