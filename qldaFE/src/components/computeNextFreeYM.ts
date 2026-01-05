import { format } from "date-fns";

export const computeNextFreeYM = (taken: Set<string>) => {
    const d = new Date();
    let ym = format(d, "yyyy-MM");
    while (taken.has(ym)) {
        d.setMonth(d.getMonth() + 1);
        ym = format(d, "yyyy-MM");
    }
    return ym;
};