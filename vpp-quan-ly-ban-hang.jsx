import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Users, BarChart3,
  Plus, Pencil, Trash2, X, Search, AlertTriangle, TrendingUp,
  ShoppingBag, Loader2, Minus, Save, Upload, Download,
  FileSpreadsheet, CheckCircle2, XCircle, ArrowLeft, Store, ShoppingBasket,
  MapPin, Phone, ClipboardCheck, ImagePlus, Image as ImageIcon, Printer,
  Truck, RotateCcw, Tag, Percent, UserCog, LogOut, Lock, ShieldCheck, KeyRound, ChevronRight
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import * as XLSX from "xlsx";

/* ===========================================================
   DESIGN SYSTEM — VPP Minh Kim official brand
   Navy #14213D, slate #40607A, gold #F2C14E, cream #EADBC8,
   light grey #F7F7F7 — taken directly from the shop's brand
   guideline. Poppins for display, Inter for body text.
=========================================================== */
const C = {
  paper: "#F8F8F6",
  paperAlt: "#F1EFE7",
  cream: "#EADBC8",
  creamSoft: "#F6EFE3",
  ink: "#14213D",
  inkSoft: "#40607A",
  inkFaint: "#E9ECF2",
  mint: "#2E8E7C", mintSoft: "#E1F2ED",
  gold: "#C6870C", goldSoft: "#FCF1D9",
  coral: "#CC4C60", coralSoft: "#F9E9EC",
  plum: "#40607A", plumSoft: "#E9EEF2",
  border: "#E1DED4",
  borderStrong: "#CFC9B8",
  text: "#1B2333",
  muted: "#5E6B7A",
  caramel: "#A9762F", caramelSoft: "#F6EFE3",
  rust: "#8A5A2B", rustSoft: "#F3EADD",
  olive: "#77843B", oliveSoft: "#EFF3E1",
};

// per-module colour, like a set of coloured index tabs
const MOD = {
  dashboard: { fg: C.ink, bg: C.inkFaint },
  products: { fg: C.mint, bg: C.mintSoft },
  orders: { fg: C.gold, bg: C.goldSoft },
  customers: { fg: C.coral, bg: C.coralSoft },
  reports: { fg: C.plum, bg: C.plumSoft },
  storefront: { fg: C.caramel, bg: C.caramelSoft },
  purchasing: { fg: C.rust, bg: C.rustSoft },
  promotions: { fg: C.olive, bg: C.oliveSoft },
  staff: { fg: C.ink, bg: C.inkFaint },
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600;700&display=swap');
`;

const LOGO_DATA_URI = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCADwAPADASIAAhEBAxEB/8QAHQAAAQQDAQEAAAAAAAAAAAAAAAUGBwgBAwkEAv/EAFYQAAEDAwEEBgUHBwgGBwkAAAECAwQABREGBxIhMQgTQVFhcRQiMoGRFUKCobHB0RYjYnKisvAkM1JTkpSzwiVjdYPS4RcnN0ZWk/E0NkNERWVzdKP/xAAbAQABBQEBAAAAAAAAAAAAAAAAAQIDBAUGB//EAD4RAAEDAgQBCAgFAgYDAAAAAAEAAgMEEQUSITFBBhMUUWFxkdEiMlKBobHB8BUzU2LhI0IHJDRykvE1gtL/2gAMAwEAAhEDEQA/AKZUUUUIRRRRQhFFFFCEUUVviRH5KylpBIHNR4AeZpQCTYI2Wit8aLIkKIZaUvHMgcB5nlSvFtkdrBdPXKz5Iz9pqY9nGwPaLrSO3MRbEWO0kZEy6ZZRu96G8b6vPAHjVkU+UZpTYKEzXNmC6hRizq5vvBPgj1j8eVe+FaWnXksRorkp5XJABcWfJKfwq5Wkuj5sxsCm/l2XctZ3Ac2GssRs926g7xHmo+VTLpjTci1RhH0xpmyaWi4xlmMkOEeOBknzrMfjtAxxZTtMrh7Iv8dh7yrAoqhwvIQ0dv3dUT05sW2pXtCVWzQl1baUOC5DKYqcebhTTxh9GDaS6M3GVpq19/pNz3j+wk/bV2E6WcketdLzPlntSle4n4CvXH0tYWCCLaytQ7XcrP10DE8Rk/Lhawdp18AD80dEp2+s8nuHn5KlzfRdu4H8p2haTaV2hHWufcKyrovXIj81tE0us/pNvJHxwavE1AgsjDUOM3+q0kfdW0MtDgGkAfqipW1OI/3Ob4HzSGGm4NPj/CoVN6MWuG0kwdQaQuB7Et3FTaj7lIFN2+bAtrltbLjukJE9kclQX2pQPkEqz9VdFVxYy/bjsq80A1oNrt+d5MRptXe2ndP1YqdtZVD1g0+I81EaeLhcLlRfNNyrS+Y96ssq2v8AIoksLYV+0BSNIs6D/MPFJ/ouD7x+Fda7hZoFwiqiT2GpsdXtMy20voPuWDUT656M+zDUiXHYVtd09MVkh22L3EZ8WlZR8AKnE8T/AF2W7kzm3t9U3XNuVBkxxvONHd/pDiPjXmq0m0novbQNMh2ZYC1qeCnJ/kqerkgeLRPrfRJ8qgC6WdKJLseTHdhSmjuuNqbKFIV3KQcEH4Uppg7WM3QJraPFk2qK9MyG/GPrpyjsWnka81VSCDYqYEHZFFFFIlRRRRQhFFFFCEUUUUIRRRRQhFFfTaFLUEpBJJwAO2nBarYW3W0pbL8pxQShCBvEKJwAAOav4FSxROkNgmPeGC5XjgWrOHJYUkcw2PaPn3fbUubH9jWsNo60rtMRFusbasOXOUkpjpxzCBzcV5cO8ipf2LdHSHbojGqtq7ahv4XGsIV6yjzBfI/wx9I/NqwsWPctQttxYjLdss7ICENtJCUJSOSQBgHy5Cs/EMbhoHdHp285KeA+vUFLBRPqBzkhys+/FMHZ1sw2e7OltfItsOptRJ/+ozUBe4r/AFaPZR7uP6VSa1p663hQkagmrS3zEds4x59g+unBZrNCtTQRGa9cjCnFcVK8z91KVZgw2orjzmIvzfsGjR38T79Fb6RHAMtO23ad/wCF4rba4FuaDcOM20O0gcT5nnXsAooraiiZE0MYAAOpU3OLjdxuis0UVIkRRRRQhFFFea5SkwobslQKghOcd57B8aZI9sbS52wSgXNgvTRTFv8AqOfDeKGnvWHtAJG6D3DhSYjaBcGMddHadT8DXJv5a4cyUxvzC3Z/K1I8GqpWZ2C6kwjPOmNtR2T6J2ixCjUNpQZoTutXCPhuS13YWPaH6Ksjwr7tu0azvqCJiHIqj2nimnfBmRZ0ZEmI+h5pY9VaDkGugoMVpa0ZqaS/z8FRqKOaDSVtlz+219H3Vuz1L9xjoN+06niqYw367Kf9c3x3f1hlPlUEzrYlQ6yIOJ49Xn7Pwrr6tKVoKVAEEYIIzmqwdILo1QL2uVqDZ4w1b7vxcftPBDErvLXY2vw9k/onidps7JPRl361RMbmas8FQogg4IwRWKdN/s77Mx+HOjOwp8dZbdbeQULQocClaTxBFNl5tbThQ4kpUDgg1DLC6M67KRkgeNF8UUUVEnoooooQiiiihCK+m0KWsJSCSTgAdtfNOCzW9aC2Q2pcl4hLaEpyoZ4AAcyo55VJFGZHWCY94YLlerT1mlSJse32+K9MucpwMtNMp3lLUrgEIA5nx+6rs7ENj1o2VW9jUOpW2LlrN5veZayFNW8EckntV3r9yeGSTo+7LIeyuwN6m1FGbf1lcGsNMqwRb2iOKB+mfnK+iOGSZe0tZHbg/wDK92y5vnebQv5/co+HcKxMYxeR0n4dh3rnc8GjrPb1BW6Skbl6TUbcB19i+bHY5V5k/Kl6UooVxQ2eG8PLsT4dtPVptDSEttpShKRgADAAr6AA4AVmpcOwuGhYcurju47koqKl8510A2HALFFFZrSVdYooooQiis1ihCzWKKKEIpI1O5+Yjs54LfClD9FAKj9gpXpratkgS1pz/MR8fSWfwT9dY2P1Ip6B7vd9+5WKVmeUBMS/PF2StRPbSDLVw4mlKe4VLUc0iTHBx414G0l8heeK9Ip2ZGABJs9eEnjzp5bALxJ+WLvalLUqOkMuAE53XCk73xG78KYN1WdzdB4qOKffR2jdabnct3HXzFhJ/RT6o+yvQORcJNXnHALK5QPApbHipurVKYQ+3uqykjilQ4FJ7xW4UV6oQCLFcIoJ6Qexm3bSY65EdLFu1gw1/JpmN1qehP8A8Nzy7+afFPCqH6r0/OttylWa8Q3YNzhOFpxp5OFNqHYe8doI4cQRwNdXLlCamx+qcKkkEKQtJwpChyUD31BPSH2StbSrU69FZZi63tbOY7gwlFxZHJBP2H5quHI0sFXzThBP6p2P08k2SLMOcZuN1zrdbU04ptYIUk4Ir4pyX62PpeejyGHGJsZam3GnE7qwpJwUKHYoHI+qm2eFSzRGN1kjHh4uiiiiok9FFFbYjK5EhDSOaj8PGlAvohe+yRAtfpLicoQcJB+cr8BVueiFswYixBtX1VH3mmlEWOO4P5xfEGRg+OQj3q7BUO9HzZw5tG1/DsIStuzxU+kXJ5PDcYSeKc9iln1R5k9lXkdbbvF0i2S0tIj22EgMsIbGENtpAGQO7AAHuqjj+JnDKYRQi8r9AO3yCfQ03SpS9+jG7r1adt7+oLo5dLl6zCVez2KI5JHgKfqQAAAMAVpgxmYkVuMwjdbbTupFbqrYRhjaCGzjd7tXHrKnqqkzv00A2HUFmsUVmtZVVioq2obedFbO9T/k/f495XJDKHiuLFS42AvO6CSoHOEk8qlWqTdMlA/6YX0rQFNP2iGVpPJWFvj4+NWaSFs0uVyhnk5tmZTVD6U2yN/HWXO6Rs/1tsc4f2c0vwOkFsemFIRraG0Vdj7LzX1qQBXOy4w1Q3cpJUyo+oo8x4HxrUhRwONaRw2LrKp9MfvZdRdN680XqR9Mexaqs1yfUCUtR5iFuHAyfVznl4U465SWe5zbRdI10t0l2LOiupdYfbOFtrByCDXQTo57XIW03TG7JLUfUEFKU3CKngFdgeQP6Cv2Tw7s0qqiMIzA3CsQVIkNjoVK9ZrArNUVaWDyqLNcWS53a8yZ8DWU22x1kJEZqKh1IKBukniDxI7fGpC1Pck2jT865HBMdhS0A/OVj1R71YHvrnlrjWEebq+5T0WO2Fa5SyqRHLsZx5WeKyWljGTk8B21VrcHlxSLIwgW6xcfMJ8Ve2jfmP34qy8mw6oYOGtYWiYeZTNgOME+9O9SVKh6wayXdOs3FscS5apiHifHcJC/qquEPaRd4O6I1z1DEA7Grsp5Hh6r6VjHvpftm2y9tKAlzIMxAPATYRYX/wCYySP2K5Co5EVrNeajeP2ktP1C6Gl5SwO0LyO8Aj4WUkzr5DQ+W5PWw328kx5jSmXMgZxhQ41OfR8gmLouEVJwpbe+rzVx++q7M7THtWWo26VaXp6HClttveROYSoqHHeH5xrzKU+dW30JDaiWZlDKNxAQAlPcO6tHk/hRonPLmFp6jb4EbqPGK9tSxoaQe770TirNYrNdQufRSVqG3LmMIfirDc6Md+O53HtSf0TyNKtYNRTQtmYWO2Kcx5YbhVB6XGzRq92hzalpyH1U2N+b1BEQOI3eHX4708Ao9qcK7DVO71F3VekoThKjhY7j3++uqupmEWq5/Kq2UO26an0e5MqGUqSeAWR28yD3iqE9JDZsNnW0GTbGEKXYrigyrW5z/Mk8W896Dw8t09tOw6odUMdSzfmM+I4H3/O6ZUxCJwlZ6rlBlFbpbKo76mlcSk8+8dhrTUhFjYpUUt2NgNx1SVc15CfBI5n+O6kdhCnXkNp9pRAFTp0YtDt632t2m3Ptb9rt38umgj1S00RupP6yykeRNWKYAEyO2ChmJtlHFWc2FaPGzbY5FbkNhrUGogJk4kes02R6jf0UnH6ylVMeibSIFtDzqMSJACld6U9ifvpAipOo9XqdV60Vk58ChJ4D3mn+OArjsOJxTEJMRfq1t2s+p9615wKanbTt3Op+gRRRRXULOWa1LfZQ6lpbqEuK9lJUAT5CtmfhTA2o5RMiPDh+aUPeFf8AOsnGsSOG0jqkNzZbad5srNHT9JmEV7XT/wA8Kpn01WgjaVEfHNdoYB9z79TXA11PsyVKlKVLitpKlIUfXAAz6p+41DPTZUF6qtcpIwl20sKSDzwXnjVvktjdPizuciuCNweCixrD5aNmWTjsVX1zccbU06neQoYI/jtpCmRlRXd0neQrihXePxpVK8c61vBt5strzg9vaD313JF1zbXW0SYk5GaXdC6rvOi9UQ9R2GT1EyKrIB4ocSfabWO1KhwI9/MCkBxC2XChWCew9hHfQDmonAOFipL5dQum+x/aFZto+jo9/tS+rWfzcuKpWVxXgOKFfaD2gg99POuaGxLaXddmOs2rxCC5EB7DVxhb2BIaz2dgWnmk9/DkTXRrSWobVqnTsK/WSWiXAmNB1lxPaO0EdigcgjsIIrn6qnMLtNlqwTCVvao16Vepxp/Zu6225uvyCSkZ5lOAn9tSD9E1QOQrAxnOO+rD9NXVYuGsGrEy7+aie2P1Mj99Tn9gVXB5zNa1FHzcI7VnVD88hW6PbLpOhTZ8O2ypEOCEqlyG0ZbYCs7u+ezOKSnjU329lFg6Hl1uK0pEnVOo0R21Y4llju97avjUGuntzRHKX5ietPdGG2A6k6tiyXlbWtMejqUhwXBs5BwSBkkeRAIx4107sCUi2tFKd3I5VzY6NcYSttmn0KBO4t10e5tX410Mu+pmtPRY7AtF3uDy2t8JhxStIHLis4SD4ZzWPiErWHM7gtGmY5wsE66Kia4bV7iwCt3St2hMjm47GKwPPdNe217SHpTKJLbUWVHXyU2Sn/0PnXLVPKeipXhswc0HiWmy148JqZBdoB94UmVmkjTmoIF7ZUYxKHm8dayv2k55HxB7xSsK3YJ46iMSRG7TsQs+SN0bi14sQtFxiszYT0R9O806goUPA1A+23RDmu9ld104Wut1FplSpdtVj1nUgcUDvCkcPPcqwFMzWINm1DbtRNDDalCPKx2pPIn3Z+ArOxB5pJGVrf7TZ3+0+R18VPTtEzXQHjt3jz2XLW+Mb7CZAByjgryPL+PGkWp66UmiG9GbXLpDjNBFqug+UIWB6obdJ3kjwSsKHlioIfbU06ptQ4pJBrfqQCRI3YrPhJsWngvdYm96UXCPYTw8zw/GrtdDqwfIGyO86vcRuzL9K9FjKI4hhrKcjzWXD9EVTGxsrMT1E7zji/UAHEnkB8a6Q2uw/IOk9IaGYTumDBZbdx/WEDfPx3z76yOUNU6jwp2T1n6DvOitUEQmqxm2br4J66AgCLZxIUnC5J3/ACSOCfx99OStcdtLLCGkDCUJCQPAV9ilw+kbR0zIG/2j/tLPKZpC88UU1dd3W4QEhEJwNfm+sK90Ekb2CBnljIPvp1U19fMhcZl5fsJUUL/VWN0/DIPuqtjjZXUEnNOINtxupaMtE7c4uFF92vV0eJU7cJSj/wDlP3U4Jr65mzWxTHFqcdQFtLWo5JIURxP0aZd2C21raWMLQopUPEHBpzWBz0jZE+kkkxLi4MdwPrf5q8qwySWenqo5HE3ZxN9iCu0rY44zC9gt6Q+ITJ1S9u2ecrPKM6f2DTQ6ahxdbArvskX/ABHacWrVg2K5EHj6I7+4abHTaVi6aeHfZIv+I7Xb/wCGbQ0ye75FYXLL8tnv+irqSc8MGvlSwkKUTgJSVHyAya173jWqUv8Akr5/1S/3TXrz32aSvPmNuQFsdDcllJCgQRltQ5f+leMZC91Q4jmK+3LdcLFFhvykrXb5jaVtPBJwhRGd093386+3h1mFJ9ocj3iq8E4mbmG6syxGM2OywEb1WS6F+qr5Yk6oaceK9OxonpJbXxCJhICNw9m8Ad4dvqmq2suAcTyHOrBaiQrZrsFg2Yp6m8X8elSxyUkrGEp+ikH3pHfTakB4EfWiG7bv6lEe0W+uX/VtxujjpdDrpS2o9qE8AffxV76azq91Kl8wkFXwrY6rPAdnCpl6MGxNnanLuF0vU5+LY7a8hlTTGA5KdICyneOd1ATjOBk72OFOnlbCy6bDGZHWXs6SbX5NbI9lGhuCXI9qVcJKe3rHQnOfpKXVfXDxq13T40HPj3C16+Ymdbbi03a1xd3HoxSFKQpJ7Uq9YHuIHfwqerjVamcDELK1MDnUs9EVjr9t9vUR/NRJC/qA++ujDDDbkVtLiQoAcK559DJO9trb8Lc8f2kV0RjfzCB4VnVX5itxeqtK7fFUkgtJ+FRtrywQrTcvS4TSWUy07zraBhO+Djex3kHj5VKdRZtGuiJt0DDSspZGM/x764fltLCzDS1+5Ist3AxIasZduKb1sua7RqC13BtW6PSkR3h/SbcO6R8cH3VObZCkAjtqt1yWX7/Y7YgnfdmodVjsSg5qxkHJiozzxUPITnPw85tr6KxyjDekNI3st9JWq7eLnYJcTdClKbJR+sOI+ylSg8q7GeFs0bo3bEW8VgMeWODhuFU7pZ2Qak2K2fVjbZM3T0v0WSrHHqHcJ4+Sg2feapXfGt2SlzsWn6xw/Culd60+i8W/XOhHEgoucF0xwexZTlBHkSk+6ucF7aX6LlxJStteFAjiDyI+NRYHM6ow0Mf60ZLT7jZOr2COru3Z2vjqnvsFsYv21LR9mWjfbeuLCnRjmhCusV9STXQ+2J9P2hTJJ4ojAgeYASPvqlnQshJkbfbU4U76YUKU/nuIa3Af26u1s8R1nylOI4uv4z8T99VOUDedraSm4Alx/wDUeZCfh5yQzSe7xKdlZorFaqgRSff4iZlteZWOC0kGlCsOJ3kkHtprmhwLTsUoJBuFX7VqFImB5ftOp9f9dPqq+wH30qbOlqk6L1VByPzTrTyR+snB/dr27ULf1DkkpTgZElPkcIX/AJDSVsfX1kzUUE8n7dvgd5Qoj/NXk8FJ0XE5afrDh4g2XaPm57DmyeyR8wmHqlf+gLhx4+iu/uGm5031YvGm/Gxxv8R2l3Vx3bLdE8imM8P2VU3unIrF60wO+xR/8Ryuq/w4FjJ3j5FZfK/Vkfv+irlvVpknMZ4d7avsNGTXw+fzDgz8w/ZXqzz6JXBsHpBXH2dbNrZqzZHbolwipfZk2xkLBGCD1YIIPYQeINVj2naEvOznUSrTc0rchOEqhSt3AcT3HuUO0e8cDV7+je2P+jPT+Rztsf8Aw00p7YNm9l11puRbblG30rGULSPXaWOS0nsI/wCR4VgRSmF9wteSMSNsVzYhyjBuEealpt0sPId6twZQvdUDg+Bxg1Y3pQ2eJqfQ2l9rmmlOu22bFbjzm98qDCuIQojkkhW80rxCKgzaPou9aC1K/ZLy0fVyqO+BhD7eeCk/eOw8O6px6G97g6msGp9jGoV78G7RXJMEK+YogB1KfEeo4PFKjWjM/RsreHyVSNm8blXFSvjVlegTq66RNa3LRiIzb1snR13B1xRIVHW0EoyO8KCkgjwB76rvquzzdN6kuNguKd2Zb5K4zw7CpBIJHgeY8CKm/onEWDQ21PXzg3fk+yiGwsjk4sKVge/q6dVuDou9Mp2lr+5JvSh26ubS+r05bLYqBZoEtThW44FOSXE5SFHHBKcZwPGoGVX0c9pye016rNa7jfLszarTGVJlvH1UjkkdqlHsA76AGwstwTvSkcpc6FvHbWn/AGa9++3XRBj+ZT5VWboybI2dHbtyWnr7k8gB+SpODjnup7k5+PbVgdRXyNZreStQL276qawcQrooGOnlNmhaMELnEMaLlefW1+btcBTTagX1jAAPL+PsqIpT/wDOSJCwBxW4s8h2k16rpPfuEtUmQolSjwGc4pjX+XI1Ddxpm0klsKHpr6eQGfYH8c/I141W1NRykxANYPQGg7Au8oqWPDKcvf63FObZLCd1DrB7UTjahHb/ADUUK7Ejmf48asMwndaSnuFM/Zvp9mz2pllttKAlIAAFPOvW8OomUdO2FmwXGVtSamYyFFFFFXlVTGv59A2nWmWDuolN9WrxPFP3prnpt1sqbFtO1hZUJ3W2Lm+WkgckKV1ifqUK6FbUx1EuxzhwLUkjPvSfuNUv6Z8BEXpBXpaRhMyNFkEeJaCD+5WdgXo1lXBwuD/yA8lYxHWCGTst4FLnQUTnazd3jzasEhXllxqrmbPG9zTba8cXHFqz38cfdVNOgqrd2q3pr5y9Pvj4OtVdPQyd3S0Ed7ZP7RqTEWXxiMngx3zaoqU2pHd4+RS1WaKKupiKKKPdQhMzaTBQ5BbkrGUIVuOfqLG6r4ZB91RhskUuPtGEJwYLsaRHWPEAH/KanHUUJM+0SYqhwdbUj4ioKsjioW1exySMGRIRv/rLSptX7Wa4jGoOZxaCcbO0Py+RXRYZJzlHLF1A+fmmdr1JbYvjQ+Y2+P2VU2OnQcag0qO+wsf4i6eu1xgxrlqJo8Pzbx/YNMXp2KxqXSScjJsDXDPH+cXV3kG3m5Jm9R81HyodnghcOryVciT31pfV+aX+qfsrJNa3TltXgk16W52i4tjdQuk3RxH/AFZ6e/2ZH/w01KSgCMGou6OP/Zpp/wD2ZH/w01KVYDtytUbKLduuyy0bQNNOw5TfVyEZXGkITlbLmOCh3jsI7R7qolbvyh2NbYLbOuLCmZdnmodXu53XmCcL3T2pUgqH1cxXT1aQpJBGahnpG7HrftC06sNJQxdI4UqJIxyPahXeg9o7OYqWGXL6J2KY9l9Ruq69OXTceHtCtesrYAuBqWAl3rU+yt1sAE/SbU2fjQ2BpfoKrXjq5Grb8eOOK2kLwPdhj66cO0qBcb/0MIBusZbV90LcRCloX7aUoPVfAtuMqz24BpK6UFumwNHbJNlVpiuPz2LUH1MJHFTqkpTx7uIdJJ5DJqdslw1p4H5KMtsSRxVdrHarjfbuxabTHVImPnCUjkkdqlHsSO+rq9HzYzC01bkOOoD8t7CpElSfWcPcO5I7B7+dfHRz2Nw9MWsS5gQ9OeAVLkkYBI+anPJA7O/n5S5f9Uw7OwYNsAW8BgkcMfh9vlzrHxjG4KJhkmdYcBxKuUdFJM7JGLlKl2ulv01A6tspL+MJSOOD+P8ABqMrvdJNylKfkrKiT6qc5x/zrx3Gc7IcclS3s4GVKUcBI+4UzZt3n6hlKtOmgsM53X5uDjxCf4z5DjXktXW1/KOpDIxZg4cP+129JQwYZHzkh9LrXp1HfJMyb+T+nzvzV8H30n1WE9vHv8fcOPKTdkuhmLTCbUpGVnipShxUrtJrXsw2exrXGQoteucFS1e0o95/jhUuQYqI7YCQBgV6LgmBxYbFYauO5XN4nibqt1ho0LbHaS02EgYrbRRW+shFFFFCEydrycWGK7/Vyk/umqidOptKdskB9IwXrHGUT3kOOire7X//AHbYHfLT+6qqh9OxWdr9sa7UWGOD73HazsJ/8xP/ALWfVT1v+hj73fRJ3QllpZ28Q2N/Am22Wzx+d6iVgfsVenRwI05EQeaApJ9yiK5xdGy8ps+2XRdyWvdQZ7bDhPYl0Fo/v10jsKC1HeY/q5LoHkVbw+2r9cz/ADccvW0j5H6KtTm0Tm9vmlHtrNYrNOTlis1iihCw4neQRUA6/aVadZR5KBu+iXNKwf0FLQ4PtXVgKhXbzEKZzi0nd65hpYPcUqUgn4KFczyoZanZMP7HA/RbGCu/rlntAhNDbs9bWdY3eFJuEaMp5rC99xIUnfSeOCe417L1fNku0u3QrZrSyRn34zKWWJrSw442nA5KbIcSMjOBkUn6k262f03AtFmkTVAJVuRjKeVgY47o++kh3XyL6f5bscbubajnfFn6lWPBW8CKpUAdDK+Wmc6zjfVmnmtGoYJIWR1DBdot6wv5JgbWujVcrRbV6i2e3BWpLOQVmMFBclCf0CODmO7AV51Xd4KSlaVApIBBBGCD3EVebQ17tdpufpVttOtNKpeOHYcqG7Ot7vgoJytH6wPDx5U3+lFsTgatssjaJoBtp6eGy7NjRx6stIHrLSP61PaOagOPHGe4oa5z25ZN/vrXLVdI2N92ff0Uy9HP/sx06f8A7ZH/AMNNShUY9HZBRsx06D22uMeX+qTUnGo3bpBssVhaUqSUqGQa+qT7ldoNvbUuTIQjHMZqGaeOBueRwA7U9rS42aLpOvukrPebPc7RPjJMK5oSmUEYSV4xgk94wPhTV1ZpbTjGs52sri6h64vxWobSlgfyVhGSUI7t9SiSeZwByHH51HtEKt5m1o4ct88B+P2VG+otQNNZk3eeEE8UpUeP0UiuKxLlk0ExULczuv8Ahb1FgMslnzeiPinZedVOuMiJbQY8cDG8OBP4efPypkX29wbQ31kx4l1XFDKfWcWfL7zSO3cNQagcDVihKhxlHHpcgesR3pT/AB5invofZchp8TZvWSZSjvKfe4qz4d32+NY1JydrsUk5+udoVrSV9JhzObhFz97pl26x6h1rKSZzbsC2ZymKgkKX3FR/jwAqbtD6HhWuM0hEdCAkcABgCnPY9PxoTad1tIxS62hKBhNeh0OGwUUYZE2y5arrpap13nRa40dtlASlIGK3VmitBUkVis1ihCKzRWKEJlbVgXo1piDm9OSPqx99Uu6a8xEjb/dGgrKYcGKwfA9Xvkft1dbVyTM1tp2EBkIUt9XkMfhXPPpFXkXrbBrS6JWVIVcnmm1d6W8NJ/cqlgzb11VN1WHgP5U1cf8ALwx958T/AAmLpyW7HQ1JYUUvRXQ42R2KSQpP1iurWh7qzf8ATkC/xiCzdIbExO7yBW2CRXJayO7shTecb44eY/g10K6Dmq03zZB8huub0uwSVRt3t6leXGj5cVp+jWtK0SQtd7KptOWQjrU+ViiiqymRRWaxQhFMPazoOJrRqEJb8hLUYq32WlboeBxgKI44BGcDvp+1gjPOo5ImStyvFwnxyOjdmabFRdpTZjY7UjqocKMwEcFJaSAR5nn8aeMXS9vaTjqUH3V675YIF1AW6l1mQkYRIjuqadR5KT2eByPCmlcLBryCT8j6v9IbHstz4oWf7aCkn4VWlfLF6keYdh8/NSsa2T1n2PbdO5qyQmiC2hKCORAxXuS0lLRbWrI7zUSzntr7Cd0fJUjvLb60fak0iTHdqj5IehsEeE48f2az5cUq26MpnH3j+VaZQRu3mb8VMra7XawomQwygdgIAHuFI9219ZIeUtOGQ52BHH7Kh57T+0KYcut25sk/PW46R91fbOzzVssgS74tpJ5pjMBvHv51nS1OO1GkcbYx26lW2UmHR6yy5u5OnUO0ec62rq1NQmf6TigOH8eJqOrprSNKfKEvyrrIz7DCSoA+fIe6nhbtjcJTgcnmRMWDnMh0q+rlT6sez+2wW0pajNtgdiUACqY5Kz1b89bMXdisjF6WmFqaP3lQhHh6zvit2NHRaGFfOPrukfd9VOzSuyZlLyZU5LkuQcFTsg7xz5chU1wrHEjgBLSRjwpSaYbbHqpAro6HBKSiH9Niy6nFaio0JsOxNex6TiQ0pw0Mjwpyx4zbKQEpAxW/yFFawACzd0VmisUqFmisUUIWaxWaKEIrFZr5WcJJJwO+kOgQmBqq8NWa56m1VIUAxYLOpeTy39wrx58h765jX+S682t55W89IdK3D3kkqUfiau70t9SiybFHICFlM7V9yKint9GQQs+7CWx9OqKXlzekBsH2Bx8zxqPC4+ao3SHd5J8T5WS1Ts84aNmi33715GHFNPJcTzSc1Y3oa64RpTa9FhSX9y26gbEFwk+qlwneZV/a9X6dVupbsMpSUhKHFtusqC21pOFJ45BHiDxq9TkG8Z4qCUWs4cF17FMvUWsZtpmyYwt7TqmslHrkb45ivB0etoDO0bZlbr2txBuTKfRbk2OaJCAN447lDCx4K8KztSgltTdxQOHsLx9R+2uX5TOrIKJ0tK6zmG57Rx81q4W2GWdrJRcFPq3zGZ0BmZHXvNPNpcQrwIyKYd92juQZXo8S3tSFOSkRmN50p3ypWM8uwZPurw6V1ImDoO4x1LAehr6tgZ5pc4o+B3h9GmnouCq/a+ZKsmPa0bxHYXl/gj96sqXF5q6opYaV1swzO7ur5q/FhzIWTPnFw3Qd/wB2T8vG0gW+VIbVEY6tlwo6xx7cB44B4182nafEkOJMqIERycdcy4HAnxx2+6o61bEiTdQvRJoSqIm4oU8lQyNxK8nh2+VfOoFaZtSVv2Vr0eKhO++oN9WlRHcnv7PHhWC3G64B0oqLuDrBhA1F1qDC6Z2VnNnUXzXOil3V+sVWORHQzGbkofa6xKt/GRTci7WWnnQEwYzyR7QZlBRApo3x2T+TemkzAoPJtqQoHgRx4A+IGBXgat2j4OnoQgw0i8IZQhbjTARx3fWyrtqxVYvWdJn/AK+TJYhthrpsoqfDqfmo7x5s1wSL9e6nzT92g322onQzlCiUqSoYUhQ5pI76bm2XWMfZ5oSXqpdr+URHcbQWA71ZVvKxzwfspv7Apjklq8FPGL6SlLSwchRSgBRHhnh7qRem8/1OwSf/AKydFR//AEz91egYPK+qgikmFi4C65nEIhTyvYw3A2S3sB2sWjavbbk6zavkudb30odiqeDhLahlDgOBwJChy4FPjSbt924WnZTcrdbBZTd50ttTy2kyA11KAcJJODzOfhVQOjtr13ZvtPtV6nKcYs1wQqNNOCQphSsb4A57i0g+499N/a1qy4a81vedYSEr9HflBtnPFLaOIbb/ALKc1uCkZzpv6qzeddk7VdLW239jTGyrSeujpgyhqFORETMCfRzu72Crd9b4CvnaJ0hGtIaF0fqf8l1TRqSH6SGBNCPRzupO7vbp3vaxnA5VX3bY5joqbJRn2us+putXSLXubC9jeTwNpWf2GqZHCwltxuSnvc8Xt2K52hNe2rWWzljWdoG8y5GW64wpQ32XUA77Su4gjHwPI1Gey3pFta4s+r7inSqoA05bvTggzQ4ZHt5T7A3fY58edVq6Ou0ibsz1JctMahK2LNfYpS8led2O8po9S+P0VBQSo9xB+bXq6LKiNHbWSezTKs/2XaTo7Whx7rJc5Nlazo8bZm9rbF5dTYjaPk1xpASZQeLu+lRz7Ixjd8edJGsNv7entuUXZmrTJf6+XGjKnmZuhPXBJ3tzdOcb3LPHFVJ2Cba5WyRu6Ji2OLczcFNqPXSVNbm4COGAc+1X23rl/aN0lbBq2RAagOTLtCSWG3S4lO4Up4KIHPGaeaUB7iRpZIJCQOtdI0kKAI4g1COmdvrd626u7MfyaUx1ciQwZ5mb2S0lSvY3e3GOfDNTTD/9mb8hXNfaNqa46V6QWr7zaXA1NbuE5llztbK95G8PEAnHjVemiEuYHeyfI4ttZWr2k9JmDp3aEdF6Z0w5qealaWFLamBpPXk/zY9VWcdp5Dj3V69WdIU6e2s2nQEjSoddnLhtuy0z8JaU+E5wnc9YJKvDOOyoq6E+z23XVl/XEyQ3Onl5bCRvbyo2Pa3s/PXnOf6JHeab+38Bvpo2llPAIm2oD4N1KIoy8stsPikzOAupy2vdI+Fs72j/AJJy9NOTGEBlb0xMsI3ELAJUEbpzugk4zxxUz3e+222aak6hkSW/k+PGMpTwV6qmwneBB8RjHmK5/dMVbkrpC3phlKnVtsR07qRk8GEk/Vk1vu+2iddejbZ9mzLjq7smX6G+oZy5ERgsjxJKgj6A76U0rXNYW+9NEjgTdWc2C9IJjanq+fYEabVakxoZkoeVL60uYcSnd3d0Y4KzzqZbylbsBcdokLf/ADQI7ArgT7hmqJ9BRSmttM9hwYX8kuAjuIdbyKtj0itfs7OtmM+9NuIF0fT6JbEE8TIWCArHckZWf1fGq1VCC/m2cVJG8huYqnHTA1qzqja3KgwnAq06dZ+To+6fVKknLyh9L1foCq9PuKddU4rmo5pWvklRSUKWpbjp3lqUck8c5PiTxpGp85DbRt2CbECbvPFFbYrqmH0uJ5g8u+tVFVwbG4U26sH0VNqadnmvm/TpBRp28bsefk8GTn829j9Ekg/ok9wq/wBqOE3dbI8ykpUHG8oUDkZ5g1yOtMncV1Lh9VXs57D/AM6vL0L9sKbzbGtnGpJX+kobeLS+4rjJYSP5ok81oHLvSP0anqYm1MRcRuLEKKJ5ifbwWy6XGHbn5LUqbHbeayHGi6kK9XJ3cZznn8alLYbZXIen0z5bZTLmKMh7I4hSuOPcMD3Uo33Z1Y7ndVXBy3RlPLVvKUWkkk9+cU77VETDiJZSMADFcngvJ5mGSOeHZr6DsC3sRxY1kbWBtuvtVb9YONXPV0m0xriG35N0DKuofAdSC5g4wc09bDsjjNy2JNwflzy0oLb9JfU4EkdoB4Z8cU95mh7S5qMXtEGMmUHet6wNJ3t/vzjnTtbTuoSO4VPhmBw0WbNZxJJvba6jrMVknDWsu0AW33UJ7bHodru1vjOyY7RTEJCVuJSSN48cE+FJGkNlZvVkhTrhc7nKRIaQ4tC5atw7wBxgY4camTV+lbXqIsrnwo77jIIQpxsKIB5jj2Uq2eEi3wW4raQlDaQlIAwAByFLDgkTKuWofZ2exsRskfiknR2QsuMvG+68GkbDGsVubiRm0NoQnASlOABUO9PJwo2DrA+ddoo+tR+6p+ryXaBHuUFyHKaQ60vmlaQR9db0bubcCOCy3eluqJWPZPO130ZLHebBGD16gzJJQhSggOsqeUFpyeHDAUPI99eLbLs8c0D0e9LIltpTcpd4U5NKeILhZUcZ7kgBI8vGr5WWzxbZC9EjtIQyOSUpwBWbtZoNyg+iSo7TjYIUAtAOD3jNTNqXB1+F7pnNhUS24Ep6K2yAHtD2P/LFfPSZBRsO2NBQwTZXTj/ds1d+5WOzs6fMeawz6JFBcG8gEIAHYKPkKz3axw2vR2H4yUhbG8gcAR2d3lTG1jWvDOIubd6UxEjNwVXtt+x06j2H2DWNijFV4tdoYW+hKfWkx+qSVJx2qTxUPDeHdUc9FnjoXa8sA4GmFcfou1f+NDaZhCKEjqwMAY4YpMt2mbXAcfMeIy2l9JStKWwAoHsPxp4qHBmQpCwE3VN+g1o+zasjamVdoEaUGHY4QXWkqKcoWSBkUg7QrLEsXTOtlmtsdtmOzdrduNNICUpylCjwHmTV67Fp+BZ3XFQo7TIXzCEgZ+FfFz05bZt1RcnIzXpSMYc3BvcOXHnR0g5y626MgsAlWJwjN+QrnejTMPWvSv1Lpueha2JdzuSVFPtIKd8hQPYQQD7q6KITuoCe7hSIvTNtN7N2RGaRJUrKlpQAontJNMjlLAbcUpbdUJ2f6k1N0bts8i23ttx22uqS3cWUD1ZMYn1JDY/pJ4kfSSaXdt82PdOmXY58B4SI0qTZ32HEg4W2pDakq7+IOauzfdMWq7vIelRGXHEDAUpAJA7uNapGlLY/KjynIzRfYSlKXNwb2By48+FSdI9LNbW1k3JwVMNSxk3rp4SIS0h1v5TCVpIyN1MQZBpW0T0d7taNvC3JsdP5OQpJkW5wrCi9kjq0lPMbuTnPakVb5/TNuduwunozQlcMuBA3jgY50qPNsI3XHEje5J7ye6mOqHW000slDAqJdD1BY6Sd6aOAhqLOClH2UhL6eJPIcqb3Sr2op2ia/c9AkFWnrMFR4HHg6c/nHsfpkAD9EJ7zUwdMPaHatNGVojSfVNXm5N/6XfYABjsr49VkfPWDx7kn9KqYXaTvK6hB9VJ9bHaf+VWQ+w512+wUThmOQbcV45LqnnlOK7Ty7q1UUVRJubqwiiiikQinDpy7yokyPLiSXY0+K4l1h9tW6tKknIUD2EYpvV9IUUqCknBByCKlilMbrpj2B4sul/Rm21QtplhFuui2o2qYLY9LYHqiQkcOvbHceG8n5pPcRUy1yW0jqO42e7Q7zZp70C6wlh1p5o4UkjtHYQRwKTwIyDwq/vR327W3aXbkWqeWLdqthvLsMq3W5YA4uMk/Eo5p8Rxp80QA5xmoTY3m+V26mytEx55lALMVcgk8UpUlJHjxNZjSW394JJC08FoVwUk+IrdVQnO30Sptjqk1U+4DlY5J8nmv+KtZuVz7NPyj/v2v+KlaioDBJ+ofAeSeHt9kfHzSMbpduzTkr+8NfjXybteP/DUr+8NfjS3ijFMNNN+qfBvknc432R8fNIRu14H/AHYlf3hv8aym7XcrSlWmpaQSAVde3w+ulyjApBSz/rHwb5I5xnsD4+aZm1CRIEOHAR+aYlPAOuniOBGEn7fdXzsulSDCmwFbzrEV4hp3kDknKR8M++nNf7Y3dbcuI5gEkLQrHsqByDWLBbGrVbkRUYJ3lLWrGN5Sjkmsv8Mn/F+l5vRtb+PHVW+ls6HzFtb/AGfovAbxed440xLI/wD2G/xrIu96P/deV/eW/wAaXsCjArU6LP8ArHwb5KrzrPYHx80hi7Xn/wAMSv7y1+NfYul2I46clf3hr8aWcUGnCml/VPg3ySGRvsD4+aSE3K5nnp6UP9+1/wAVbUz7gedkkJ832v8AipSrNPEMg3kPgPJNL2+yPj5rVHWtbQU4yppR5oJBI944VsopHv8Af4trLbCULlTnuDEVnitZ7z3DxNPklZCzM8prWF7rNC91znxrfH66QvAJCUpAypajySkdpPdULdIjbI1s2sXVtKZf1dcGj6BCJC0wmzw65zv8B84jA9UE14tuW16DsyjqXLdjXfXElo+iW9KssW5ChwWvu/eX4J41RXWGo7lervLvV6nOz7rNWXXXnTkqJ7T2AAcAkcAMY4VLSxOl/rTCzeA4nv8AJMmeGnIzU9a8eortLlzZEuZKdlT5TinX33Fby1qUclRPeTTfr6WoqUVEkk8zXzU0shkddNYwMFkUUUVEnoooooQiiiihC+kqUkhSSQRyIpcsl4fjzGJMeS7EmsLC2X2llCkrHJSVDilQpBoqSOV0ZuEx7A8aq8Ww3pKQrsiLYNpMoW25ow3Gv6AEoc7g+OST+ljdPbunjVmGL2YyGvlPqwy6AWprJ3mHAeRz83Pjw7jXJWFcFN4Q9laOWe0fjUybGduertniUQob7d50+o/nLXMUS2AefVq5tnw4p7002ajEx5ymOV3VwKRkpj9GUXHWukDa0OJC0KCkqGQQcg191BuyzatovWyUI0jfRYbwviux3MgJWrtDfHCvoHPgKklOqlwHQxqG2vwFcuuQC4yr3jlWY6uNOctU3Ievdvjw99lcbBzovEc3Zx8PK6dNYrzQJ8Oc2HIclp9J7UKBr0gg1fY9rxmabhQEFpsVmiiinJFis1is0IWKKKzQhYo7KDivFdLtbrY31k+axHHYFq4nyHM0ySRkbczzYJWtLjZouV7q0TJUeJHU/JebZaTxUtasAe+mXJ1xJuT6oulbU/Od5F5xOEJ8cfiRUebS9caQ0YoydoupTdrukbzVitygtYPYFAEBA8VbvvrLGJmpOSiZnPXs0e/j7rq2aURDNUOyjq4+HD32UjytT3C+OuRdMMhDCM9dc5A3Wmx2lIPM+dV62w7f7PpFEuw7OJKbxqB3KJuoXcONtHtDWeC1Dv8AZH6VQ9tl286q17GXami3p3TI9VNshrwHE9gdWMFf6oAT4HnUKS55XlDOUp5Z7T+FaVNhohcJqt2d/AcB3D67qrLVGQc3CMrfie/7slC+3mTLnSJkuU7MnyHC4++8srUtZ5qUTzNIS1KUoqUSSeJJr5oqzJK6Q6qJjA0aIoooqNPRRRRQhFFFFCEUUUUIRRRRQhFbGXnGV77ayk+Fa6KUG2oQleLdEkjrhuKByFJHI/dU0bNukRtF0kwiIq5taitKQE+iXTL2E9yXPbT5EkeFQBX224ttW8hZSe8GrHSMwyyDMFCYrG7TZXm0rt/2U6gWg3qJddFXFWMvMZej5795AyB5pHnUvaZv067Mpf0hrixanj4yGw+hTnkQDke+uY7VzeTwcCXB8D9VeyLdWkPJebU7HdSchxBwQfAjjWZJgtBI7NETG79pI+WnirTa6pYLPAeO3X+V1FOqdSwuFz0o+oDmuOokffWU7RrWhW7KgXCOrt3mwcfXXPbTW2faRYwlFp1/eEtp4Jaek9cgfRdChT6t3Sk2ssJQJUyzXNI4H0m2o4+ZQU1H+D17fyam4/c0H5WTxXUx9eK3cSPndXWTtE00RkyJA82DQvaLplIyJEhXgGDVPW+ldrIcJWkNGvnvMR1P+evpfSu1bu/mNE6MaV3iK6f89NOHYztzjP8Aif8A6S9KoPZd4jyVtntpdoziNCnyFdmEJH31p/LLUk/1bTpR/jyW9vEfYB9dU+ndKfam5kwk6etgx/8AL23JH9tRpk6j267UryFIuOv7o2hXNuK4mOCPJoJNH4PiLvzqnKOxoHzujp1KPUhv3k/SyvHqK46hiRDJ1Xq6z6Xh4yetkIaJHhxyfjUR6n217HtNrWYbl11xch2oBajE+Li8ZHkFVTS4Xgy5BkS5EmY+eJcdWVqP0lHNeB24Ok+olKPHmafHgNAx2aYmV37jf4bfBI7EalwyxgMHZp/KnjaH0j9oGo4rkC1yI2k7QRu+j2sdWsp7lPH1j9HdqEJlzClrUkqecWSVLWT6x7Sc8SfOktxxxxW8talHvJr4rV54MGWIZQqfNXN3m5Wx55x1W8tRJ+ytdFFQE33UqKKKKRCKKKKEIooooQv/2Q==";

const fmtVND = (n) => (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "₫";
const fmtDate = (iso) => new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

const VI_ONES = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
function readThreeDigitsVN(num, forceHundred) {
  const hundred = Math.floor(num / 100);
  const ten = Math.floor((num % 100) / 10);
  const unit = num % 10;
  let str = "";
  if (hundred > 0 || forceHundred) {
    str += VI_ONES[hundred] + " trăm ";
    if (ten === 0 && unit > 0) str += "lẻ ";
  }
  if (ten > 1) {
    str += "mươi ".replace("mươi", VI_ONES[ten] + " mươi") + " ";
    if (unit === 1) str += "mốt ";
    else if (unit === 5) str += "lăm ";
    else if (unit > 0) str += VI_ONES[unit] + " ";
  } else if (ten === 1) {
    str += "mười ";
    if (unit === 5) str += "lăm ";
    else if (unit > 0) str += VI_ONES[unit] + " ";
  } else if (unit > 0) {
    str += VI_ONES[unit] + " ";
  }
  return str.trim();
}
function numberToVietnameseWords(num) {
  num = Math.round(Number(num) || 0);
  if (num === 0) return "Không đồng";
  const units = ["", "nghìn", "triệu", "tỷ"];
  const groups = [];
  let n = num;
  while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); }
  let str = "";
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue;
    str += readThreeDigitsVN(groups[i], i < groups.length - 1) + " " + units[i] + " ";
  }
  str = str.replace(/\s+/g, " ").trim();
  return str.charAt(0).toUpperCase() + str.slice(1) + " đồng";
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ---------------- công nợ (debt) helpers ---------------- */
const getOrderPaid = (order) => (order.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);
const getOrderDebt = (order) => order.status === "Đã hủy" ? 0 : Math.max(0, (order.total || 0) - getOrderPaid(order));
function getPaymentInfo(order) {
  if (order.status === "Đã hủy") return { label: "—", tone: "muted" };
  const paid = getOrderPaid(order);
  const debt = getOrderDebt(order);
  if (debt <= 0) return { label: "Đã thu đủ", tone: "mint" };
  if (paid > 0) return { label: "Thu một phần", tone: "gold" };
  return { label: "Ghi nợ", tone: "coral" };
}
const getCustomerDebt = (customerId, orders) => orders.filter((o) => o.customerId === customerId).reduce((s, o) => s + getOrderDebt(o), 0);

/* ---------------- trả hàng / đổi hàng ---------------- */
const getOrderReturnedAmount = (order) => (order.returns || []).reduce((s, r) => s + (Number(r.netAdjustment) || 0), 0);
// getOrderDebt ở trên đã dùng order.total; khi có trả/đổi hàng, order.total được cập nhật trực tiếp
// (cộng/trừ netAdjustment) ngay khi xử lý trả hàng, nên getOrderPaid/getOrderDebt vẫn đúng mà không cần sửa lại.

/* ---------------- công nợ phải trả nhà cung cấp ---------------- */
const getPOPaid = (po) => (po.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);
const getPODebt = (po) => Math.max(0, (po.total || 0) - getPOPaid(po));
function getPOPaymentInfo(po) {
  const paid = getPOPaid(po);
  const debt = getPODebt(po);
  if (debt <= 0) return { label: "Đã thanh toán", tone: "mint" };
  if (paid > 0) return { label: "Trả một phần", tone: "gold" };
  return { label: "Còn nợ NCC", tone: "coral" };
}
const getSupplierDebt = (supplierId, purchaseOrders) => purchaseOrders.filter((po) => po.supplierId === supplierId).reduce((s, po) => s + getPODebt(po), 0);
const todayISO = () => new Date().toISOString();
const isSameDay = (iso, d2) => new Date(iso).toDateString() === d2.toDateString();
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

/* ---------------- bulk import / template helpers ---------------- */
const IMPORT_HEADERS = ["Tên sản phẩm", "Mã SKU", "Danh mục", "Giá vốn", "Giá bán", "Số lượng tồn", "Đơn vị tính"];

const normalizeStr = (s) =>
  s == null ? "" : s.toString().replace(/đ/g, "d").replace(/Đ/g, "d")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const IMPORT_HEADER_MAP = {
  "ten san pham": "name", "ten": "name", "san pham": "name",
  "ma sku": "sku", "sku": "sku", "ma": "sku", "ma san pham": "sku",
  "danh muc": "category", "loai": "category",
  "gia von": "cost", "von": "cost",
  "gia ban": "price", "gia": "price",
  "so luong ton": "quantity", "so luong": "quantity", "ton kho": "quantity", "ton": "quantity",
  "don vi tinh": "unit", "don vi": "unit", "dvt": "unit",
};

function mapImportRow(rawRow) {
  const out = {};
  for (const [k, v] of Object.entries(rawRow)) {
    const field = IMPORT_HEADER_MAP[normalizeStr(k)];
    if (field && out[field] === undefined) out[field] = v;
  }
  const name = (out.name ?? "").toString().trim();
  const sku = (out.sku ?? "").toString().trim();
  const category = (out.category ?? "").toString().trim();
  const unit = (out.unit ?? "").toString().trim() || "cái";
  const price = Number(out.price) || 0;
  const cost = Number(out.cost) || 0;
  const quantity = Number(out.quantity) || 0;
  return { name, sku, category, unit, price, cost, quantity, valid: name.length > 0 };
}

function parseProductFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });
        resolve(json.map(mapImportRow));
      } catch (e) { reject(e); }
    };
    reader.onerror = () => reject(new Error("Không đọc được file"));
    reader.readAsArrayBuffer(file);
  });
}

function resizeImageFile(file, maxDim = 480, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) { height = Math.round(height * (maxDim / width)); width = maxDim; }
        else if (height >= width && height > maxDim) { width = Math.round(width * (maxDim / height)); height = maxDim; }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Không đọc được ảnh"));
      img.src = evt.target.result;
    };
    reader.onerror = () => reject(new Error("Không đọc được file"));
    reader.readAsDataURL(file);
  });
}

function downloadProductTemplate() {
  const sample = [
    ["Bút bi Thiên Long TL-027", "BB-027", "Bút viết", 2200, 4000, 100, "cây"],
    ["Vở kẻ ngang Campus 96 trang", "VO-096", "Vở - Giấy", 7500, 12000, 50, "quyển"],
  ];
  const ws = XLSX.utils.aoa_to_sheet([IMPORT_HEADERS, ...sample]);
  ws["!cols"] = IMPORT_HEADERS.map(() => ({ wch: 20 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sản phẩm");
  XLSX.writeFile(wb, "mau-nhap-san-pham-VPP-Minh-Kim.xlsx");
}

/* ---------------- seed data — văn phòng phẩm ---------------- */
const seedProducts = () => ([
  { id: uid(), name: "Bút bi Thiên Long TL-027", sku: "BB-027", category: "Bút viết", price: 4000, cost: 2200, quantity: 210, unit: "cây" },
  { id: uid(), name: "Vở kẻ ngang Campus 96 trang", sku: "VO-096", category: "Vở - Giấy", price: 12000, cost: 7500, quantity: 84, unit: "quyển" },
  { id: uid(), name: "Bút dạ quang highlight", sku: "HL-004", category: "Bút viết", price: 9000, cost: 5000, quantity: 4, unit: "cây" },
  { id: uid(), name: "Kẹp giấy bướm 32mm", sku: "KG-032", category: "Dụng cụ văn phòng", price: 15000, cost: 8000, quantity: 60, unit: "hộp" },
  { id: uid(), name: "File hồ sơ 4 vòng A4", sku: "FS-004", category: "Lưu trữ", price: 38000, cost: 22000, quantity: 3, unit: "cái" },
  { id: uid(), name: "Bút chì gỗ 2B Staedtler", sku: "BC-2B", category: "Bút viết", price: 3500, cost: 2000, quantity: 150, unit: "cây" },
]);
const seedCustomers = () => ([
  { id: uid(), name: "Trường Tiểu học Kim Đồng", phone: "0901112233", address: "Q3, TP.HCM", note: "Đặt hàng đầu năm học" },
  { id: uid(), name: "Nguyễn Thị Hoa", phone: "0912223344", address: "Gò Vấp, TP.HCM", note: "" },
  { id: uid(), name: "Công ty TNHH Minh Phát", phone: "0987334455", address: "Bình Thạnh, TP.HCM", note: "Khách sỉ" },
]);
const seedOrders = (products, customers) => {
  const mk = (daysBack, custIdx, items, status, paidRatio = 1) => {
    const its = items.map(([pIdx, qty]) => { const p = products[pIdx]; return { productId: p.id, name: p.name, price: p.price, qty }; });
    const total = its.reduce((s, i) => s + i.price * i.qty, 0);
    const payments = paidRatio > 0 ? [{ id: uid(), date: daysAgo(daysBack).toISOString(), amount: Math.round(total * paidRatio), note: paidRatio >= 1 ? "Thanh toán đủ khi mua" : "Đặt cọc trước" }] : [];
    return { id: uid(), code: "DH" + Math.floor(100000 + Math.random() * 900000), customerId: customers[custIdx].id, date: daysAgo(daysBack).toISOString(), items: its, total, status, note: "", channel: "Tại quầy", payments };
  };
  return [
    mk(0, 0, [[0, 50], [1, 20]], "Hoàn thành", 1),
    mk(1, 1, [[2, 2], [3, 1]], "Hoàn thành", 1),
    mk(2, 2, [[4, 5], [5, 30]], "Hoàn thành", 0), // khách sỉ mua chịu, chưa trả
    mk(3, 0, [[1, 30]], "Đang xử lý", 0.4), // trường học đặt cọc trước
    mk(5, 2, [[0, 100]], "Hoàn thành", 1),
    mk(9, 1, [[3, 2]], "Đã hủy", 0),
  ];
};

const seedSuppliers = () => ([
  { id: uid(), name: "Cty TNHH Văn phòng phẩm Thiên Long", phone: "0283 8123456", address: "Q. Tân Bình, TP.HCM", note: "NCC bút viết chính" },
  { id: uid(), name: "Nhà sách Campus", phone: "0283 8654321", address: "Q.5, TP.HCM", note: "NCC vở, giấy" },
]);

const seedPurchaseOrders = (products, suppliers) => {
  const its = [[0, 200], [5, 300]].map(([pIdx, qty]) => { const p = products[pIdx]; return { productId: p.id, name: p.name, cost: p.cost, qty }; });
  const total = its.reduce((s, i) => s + i.cost * i.qty, 0);
  return [
    { id: uid(), code: "PN" + Math.floor(100000 + Math.random() * 900000), supplierId: suppliers[0].id, date: daysAgo(7).toISOString(), items: its, total, status: "Đã nhận hàng", note: "", payments: [{ id: uid(), date: daysAgo(7).toISOString(), amount: Math.round(total * 0.5), note: "Trả trước một phần" }] },
  ];
};

const seedPromotions = () => ([
  { id: uid(), code: "KHAITRUONG10", type: "percent", value: 10, active: true, note: "Giảm 10% mùa khai trường" },
  { id: uid(), code: "GIAM20K", type: "fixed", value: 20000, active: true, note: "Giảm 20.000đ cho đơn từ 200.000đ" },
]);

const seedStaff = () => ([
  { id: uid(), name: "Chủ shop", pin: "0000", role: "admin" },
  { id: uid(), name: "Nhân viên bán hàng", pin: "1111", role: "staff" },
]);

/* ---------------- storage ---------------- */
async function loadKey(key) { try { const r = await window.storage.get(key, false); return r && r.value ? JSON.parse(r.value) : null; } catch { return null; } }
async function saveKey(key, value) { try { await window.storage.set(key, JSON.stringify(value), false); return true; } catch (e) { console.error(e); return false; } }

/* ---------------- primitives ---------------- */
function Badge({ children, tone = "muted" }) {
  const map = { mint: MOD.products, gold: MOD.orders, coral: MOD.customers, plum: MOD.reports, muted: { fg: C.inkSoft, bg: C.inkFaint } };
  const t = map[tone];
  return <span style={{ background: t.bg, color: t.fg, fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 6, display: "inline-block", whiteSpace: "nowrap" }}>{children}</span>;
}

function IconBtn({ onClick, title, children, tone = "ink" }) {
  const fg = tone === "coral" ? C.coral : C.inkSoft;
  return (
    <button onClick={onClick} title={title} style={{ border: `1px solid ${C.border}`, background: C.paper, color: fg, borderRadius: 7, width: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = tone === "coral" ? C.coralSoft : C.inkFaint; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = C.paper; }}>
      {children}
    </button>
  );
}

function Button({ onClick, children, variant = "primary", type = "button", style: extra = {}, disabled }) {
  const base = { fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 14, borderRadius: 8, padding: "9px 16px", display: "inline-flex", alignItems: "center", gap: 7, cursor: disabled ? "not-allowed" : "pointer", border: "1px solid transparent", transition: "all .15s", opacity: disabled ? 0.5 : 1 };
  const variants = {
    primary: { background: C.ink, color: "#fff" },
    accent: { background: C.mint, color: "#fff" },
    ghost: { background: "transparent", color: C.inkSoft, border: `1px solid ${C.border}` },
    danger: { background: C.coral, color: "#fff" },
  };
  return <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...extra }}>{children}</button>;
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 12.5, fontWeight: 700, color: C.muted, marginBottom: 6, letterSpacing: 0.3, textTransform: "uppercase" }}>{label}</div>
      {children}
    </label>
  );
}

const inputStyle = { width: "100%", boxSizing: "border-box", fontFamily: "Inter, sans-serif", fontSize: 14, padding: "9px 11px", borderRadius: 7, border: `1.5px solid ${C.borderStrong}`, color: C.text, background: C.paper, outline: "none" };

function Modal({ title, onClose, children, width = 480, accent = C.ink }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(35,42,61,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: C.paper, borderRadius: 12, width, maxWidth: "100%", maxHeight: "88vh", overflowY: "auto", boxShadow: "0 24px 64px rgba(35,42,61,0.28)", borderTop: `4px solid ${accent}` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "17px 22px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: C.paper }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontSize: 19, fontWeight: 700, color: C.ink, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 4 }}><X size={19} /></button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, hint }) {
  return (
    <div style={{ textAlign: "center", padding: "56px 20px", color: C.muted }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12, opacity: 0.45 }}>{icon}</div>
      <div style={{ fontFamily: "Poppins, sans-serif", fontSize: 17, color: C.inkSoft, marginBottom: 4, fontWeight: 600 }}>{title}</div>
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 13.5 }}>{hint}</div>
    </div>
  );
}

// decorative "ruler" rule — a strip of tick marks, like a stationery ruler
function RulerRule({ color = C.borderStrong }) {
  return (
    <div style={{
      height: 10, marginBottom: 20,
      backgroundImage: `repeating-linear-gradient(90deg, ${color} 0, ${color} 1px, transparent 1px, transparent 8px)`,
      backgroundSize: "100% 6px", backgroundPosition: "left top", backgroundRepeat: "no-repeat",
      opacity: 0.55,
    }} />
  );
}

/* ===========================================================
   APP SHELL
=========================================================== */
export default function App() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [staff, setStaff] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [bizInfo, setBizInfo] = useState({ name: "HỘ KINH DOANH VPP MINH KIM", address: "243 Hồng Thái, Lâm Đồng", taxCode: "", representative: "" });
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    (async () => {
      let p = await loadKey("products"), c = await loadKey("customers"), o = await loadKey("orders");
      let sup = await loadKey("suppliers"), po = await loadKey("purchaseOrders");
      let promo = await loadKey("promotions"), stf = await loadKey("staff");
      let biz = await loadKey("bizInfo");
      let first = false;
      if (!p) { p = seedProducts(); first = true; }
      if (!c) { c = seedCustomers(); first = true; }
      if (!o) { o = seedOrders(p, c); first = true; }
      if (!sup) { sup = seedSuppliers(); first = true; }
      if (!po) { po = seedPurchaseOrders(p, sup); first = true; }
      if (!promo) { promo = seedPromotions(); first = true; }
      if (!stf) { stf = seedStaff(); first = true; }
      setProducts(p); setCustomers(c); setOrders(o);
      setSuppliers(sup); setPurchaseOrders(po); setPromotions(promo); setStaff(stf);
      if (biz) setBizInfo(biz);
      if (first) {
        await saveKey("products", p); await saveKey("customers", c); await saveKey("orders", o);
        await saveKey("suppliers", sup); await saveKey("purchaseOrders", po); await saveKey("promotions", promo); await saveKey("staff", stf);
      }
      setLoading(false);
    })();
  }, []);

  const showToast = useCallback((msg, tone = "mint") => { setToast({ msg, tone }); setTimeout(() => setToast(null), 2600); }, []);
  const persistProducts = useCallback(async (n) => { setProducts(n); await saveKey("products", n); }, []);
  const persistCustomers = useCallback(async (n) => { setCustomers(n); await saveKey("customers", n); }, []);
  const persistOrders = useCallback(async (n) => { setOrders(n); await saveKey("orders", n); }, []);
  const persistSuppliers = useCallback(async (n) => { setSuppliers(n); await saveKey("suppliers", n); }, []);
  const persistPurchaseOrders = useCallback(async (n) => { setPurchaseOrders(n); await saveKey("purchaseOrders", n); }, []);
  const persistPromotions = useCallback(async (n) => { setPromotions(n); await saveKey("promotions", n); }, []);
  const persistStaff = useCallback(async (n) => { setStaff(n); await saveKey("staff", n); }, []);
  const persistBizInfo = useCallback(async (n) => { setBizInfo(n); await saveKey("bizInfo", n); }, []);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.paper }}>
        <style>{FONTS}</style>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, color: C.inkSoft }}>
          <Loader2 className="spin" size={26} />
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 14 }}>Đang tải dữ liệu…</div>
        </div>
        <style>{`.spin{animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen staff={staff} onLogin={setCurrentUser} />;
  }

  const navItems = [
    { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard, roles: ["admin", "staff"] },
    { id: "storefront", label: "Cửa hàng online", icon: Store, roles: ["admin", "staff"] },
    { id: "products", label: "Sản phẩm", icon: Package, roles: ["admin", "staff"] },
    { id: "orders", label: "Đơn hàng", icon: ShoppingCart, roles: ["admin", "staff"] },
    { id: "purchasing", label: "Nhập hàng", icon: Truck, roles: ["admin"] },
    { id: "customers", label: "Khách hàng", icon: Users, roles: ["admin", "staff"] },
    { id: "promotions", label: "Khuyến mãi", icon: Tag, roles: ["admin"] },
    { id: "reports", label: "Báo cáo", icon: BarChart3, roles: ["admin"] },
    { id: "staff", label: "Nhân viên", icon: UserCog, roles: ["admin"] },
  ].filter((item) => item.roles.includes(currentUser.role));

  return (
    <div style={{ minHeight: "100vh", background: C.paper, fontFamily: "Inter, sans-serif", color: C.text }}>
      <style>{FONTS}</style>
      <style>{`
        * { box-sizing: border-box; }
        ::selection { background: ${C.mintSoft}; }
        table { border-collapse: collapse; width: 100%; }
        input:focus, select:focus { border-color: ${C.ink} !important; box-shadow: 0 0 0 3px ${C.inkFaint}; }
        .num { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
        .grid-paper {
          background-image:
            linear-gradient(${C.border} 1px, transparent 1px),
            linear-gradient(90deg, ${C.border} 1px, transparent 1px);
          background-size: 28px 28px;
          background-position: -1px -1px;
        }
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; padding: 26px !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh" }}>
        {/* SIDEBAR — folder-tab index */}
        <aside style={{ width: 226, background: C.ink, color: "#fff", display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
          <div style={{ padding: "0 20px 26px 20px", display: "flex", alignItems: "center", gap: 10 }}>
            <img src={LOGO_DATA_URI} alt="VPP Minh Kim" style={{ width: 38, height: 38, borderRadius: "50%", flexShrink: 0, objectFit: "cover", boxShadow: "0 0 0 2px rgba(242,193,78,0.35)" }} />
            <div>
              <div style={{ fontFamily: "Poppins, sans-serif", fontSize: 16.5, fontWeight: 700, color: "#fff", lineHeight: 1.15, letterSpacing: 0.3 }}>VPP MINH KIM</div>
              <div style={{ fontSize: 9.5, color: C.gold, letterSpacing: 0.6, fontWeight: 600, marginTop: 1 }}>ĐỒNG HÀNH CÙNG TRI THỨC</div>
            </div>
          </div>
          <nav style={{ display: "flex", flexDirection: "column", gap: 2, padding: "0 12px" }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              const mod = MOD[item.id];
              return (
                <button key={item.id} onClick={() => setTab(item.id)} style={{
                  display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 8,
                  border: "none", cursor: "pointer", textAlign: "left", position: "relative",
                  background: active ? "rgba(255,255,255,0.08)" : "transparent",
                  color: active ? "#fff" : "rgba(255,255,255,0.62)",
                  fontFamily: "Inter, sans-serif", fontSize: 14.5, fontWeight: active ? 700 : 500,
                }}>
                  {/* index-tab chip */}
                  <span style={{ width: 5, height: active ? 20 : 8, borderRadius: 3, background: mod.fg, transition: "height .15s", flexShrink: 0 }} />
                  <Icon size={16.5} />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div style={{ marginTop: "auto", padding: "14px 20px 0", borderTop: "1px solid rgba(255,255,255,0.1)", marginLeft: 12, marginRight: 12 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 12.5, color: "#fff", fontWeight: 600 }}>{currentUser.name}</div>
                <div style={{ fontSize: 10.5, color: C.gold, fontWeight: 600 }}>{currentUser.role === "admin" ? "Chủ shop" : "Nhân viên"}</div>
              </div>
              <button onClick={() => setCurrentUser(null)} title="Đăng xuất" style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 7, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.7)", cursor: "pointer" }}>
                <LogOut size={14} />
              </button>
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", lineHeight: 1.7 }}>
              0917 365 625<br />243 Hồng Thái, Lâm Đồng
            </div>
            <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.32)", marginTop: 8 }}>
              Dữ liệu lưu tự động trên tài khoản này.
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <main className="grid-paper" style={{ flex: 1, minWidth: 0, padding: "28px 34px 60px", backgroundColor: C.paper, backgroundImage: `linear-gradient(${C.paperAlt}55 1px, transparent 1px), linear-gradient(90deg, ${C.paperAlt}55 1px, transparent 1px)`, backgroundSize: "28px 28px" }}>
          {tab === "dashboard" && <Dashboard products={products} customers={customers} orders={orders} purchaseOrders={purchaseOrders} setTab={setTab} />}
          {tab === "products" && <ProductsPage products={products} persist={persistProducts} showToast={showToast} />}
          {tab === "orders" && <OrdersPage orders={orders} persist={persistOrders} products={products} persistProducts={persistProducts} customers={customers} promotions={promotions} showToast={showToast} />}
          {tab === "purchasing" && (
            <PurchasingPage
              suppliers={suppliers} persistSuppliers={persistSuppliers}
              purchaseOrders={purchaseOrders} persistPurchaseOrders={persistPurchaseOrders}
              products={products} persistProducts={persistProducts}
              showToast={showToast}
            />
          )}
          {tab === "customers" && <CustomersPage customers={customers} persist={persistCustomers} orders={orders} persistOrders={persistOrders} showToast={showToast} />}
          {tab === "promotions" && <PromotionsPage promotions={promotions} persist={persistPromotions} showToast={showToast} />}
          {tab === "storefront" && (
            <StorefrontPage
              products={products} customers={customers} orders={orders} promotions={promotions}
              persistProducts={persistProducts} persistCustomers={persistCustomers} persistOrders={persistOrders}
              showToast={showToast}
            />
          )}
          {tab === "reports" && <ReportsPage orders={orders} products={products} customers={customers} bizInfo={bizInfo} persistBizInfo={persistBizInfo} />}
          {tab === "staff" && <StaffPage staff={staff} persist={persistStaff} currentUser={currentUser} showToast={showToast} />}
        </main>
      </div>


      {toast && (
        <div style={{ position: "fixed", bottom: 22, right: 22, zIndex: 200, background: toast.tone === "coral" ? C.coral : C.ink, color: "#fff", padding: "12px 18px", borderRadius: 9, fontSize: 14, fontWeight: 600, boxShadow: "0 12px 32px rgba(0,0,0,0.22)" }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

/* ---------------- page header with module colour ---------------- */
/* ===========================================================
   ĐĂNG NHẬP — chọn tài khoản + nhập mã PIN
   Lưu ý: đây là lớp xác thực đơn giản để phân biệt người thao
   tác (chủ shop / nhân viên), không phải bảo mật cấp doanh
   nghiệp — dữ liệu vẫn nằm chung trong không gian lưu trữ của
   tài khoản Claude đang mở app.
=========================================================== */
function LoginScreen({ staff, onLogin }) {
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const tryLogin = (person, pinValue) => {
    if (pinValue === person.pin) { onLogin(person); }
    else { setError("Mã PIN không đúng, thử lại nhé."); setPin(""); }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "Inter, sans-serif" }}>
      <style>{FONTS}</style>
      <div style={{ width: 360, maxWidth: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 26 }}>
          <img src={LOGO_DATA_URI} alt="VPP Minh Kim" style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 12px" }} />
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 19, color: "#fff" }}>VPP MINH KIM</div>
          <div style={{ fontSize: 11.5, color: C.gold, fontWeight: 600, letterSpacing: 0.5 }}>ĐỒNG HÀNH CÙNG TRI THỨC</div>
        </div>

        {!selected ? (
          <div style={{ background: "#fff", borderRadius: 14, padding: 20 }}>
            <div style={{ fontSize: 13, color: C.muted, fontWeight: 700, marginBottom: 12, textAlign: "center" }}>Chọn tài khoản đăng nhập</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {staff.map((p) => (
                <button key={p.id} onClick={() => { setSelected(p); setError(""); }} style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", borderRadius: 10,
                  border: `1px solid ${C.border}`, background: C.paper, cursor: "pointer", textAlign: "left",
                }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: p.role === "admin" ? C.ink : C.mintSoft, color: p.role === "admin" ? "#fff" : C.mint, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {p.role === "admin" ? <ShieldCheck size={16} /> : <Users size={16} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{p.name}</div>
                    <div style={{ fontSize: 11.5, color: C.muted }}>{p.role === "admin" ? "Chủ shop — toàn quyền" : "Nhân viên — bán hàng"}</div>
                  </div>
                  <ChevronRight size={16} color={C.muted} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ background: "#fff", borderRadius: 14, padding: 22 }}>
            <button onClick={() => { setSelected(null); setPin(""); setError(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, padding: 0, marginBottom: 14 }}>
              <ArrowLeft size={14} /> Chọn tài khoản khác
            </button>
            <div style={{ textAlign: "center", marginBottom: 18 }}>
              <div style={{ width: 46, height: 46, borderRadius: "50%", background: C.inkFaint, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px" }}>
                <Lock size={20} />
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{selected.name}</div>
              <div style={{ fontSize: 12, color: C.muted }}>Nhập mã PIN để tiếp tục</div>
            </div>
            <input
              type="password" inputMode="numeric" autoFocus maxLength={8} value={pin}
              onChange={(e) => { setPin(e.target.value); setError(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") tryLogin(selected, pin); }}
              style={{ ...inputStyle, textAlign: "center", fontSize: 22, letterSpacing: 6, padding: "12px 10px", marginBottom: 10 }}
              placeholder="••••"
            />
            {error && <div style={{ color: C.coral, fontSize: 12.5, textAlign: "center", marginBottom: 10 }}>{error}</div>}
            <Button variant="accent" onClick={() => tryLogin(selected, pin)} style={{ width: "100%", justifyContent: "center" }}>
              <KeyRound size={14} /> Đăng nhập
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function PageHeader({ module, eyebrow, title, action }) {
  const mod = MOD[module];
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color: mod.fg, letterSpacing: 1.2, marginBottom: 4 }}>{eyebrow}</div>
          <h1 style={{ fontFamily: "Poppins, sans-serif", fontSize: 27, fontWeight: 700, color: C.ink, margin: 0 }}>{title}</h1>
        </div>
        {action}
      </div>
      <RulerRule color={mod.fg} />
    </div>
  );
}

const panelStyle = { background: C.paper, border: `1px solid ${C.border}`, borderRadius: 12, padding: 18, boxShadow: "0 1px 0 rgba(35,42,61,0.02)" };
const panelTitleStyle = { fontFamily: "Poppins, sans-serif", fontSize: 15.5, fontWeight: 700, color: C.ink, marginBottom: 12 };

function StatCard({ label, value, icon, mod }) {
  const t = MOD[mod];
  return (
    <div style={{ background: C.paper, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 18px", borderLeft: `4px solid ${t.fg}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontSize: 12.5, color: C.muted, fontWeight: 700 }}>{label}</span>
        <span style={{ width: 28, height: 28, borderRadius: 7, background: t.bg, color: t.fg, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>
      </div>
      <div className="num" style={{ fontSize: 21, fontWeight: 700, color: C.ink }}>{value}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const tone = status === "Hoàn thành" ? "mint" : status === "Đã hủy" ? "coral" : "gold";
  return <Badge tone={tone}>{status}</Badge>;
}

function ChannelBadge({ channel }) {
  const isWeb = channel === "Website online";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700,
      color: isWeb ? C.caramel : C.inkSoft, background: isWeb ? C.caramelSoft : C.inkFaint,
      padding: "3px 9px", borderRadius: 6,
    }}>
      {isWeb ? <Store size={11} /> : <ShoppingBag size={11} />}
      {isWeb ? "Website" : "Tại quầy"}
    </span>
  );
}

function PaymentBadge({ order }) {
  const info = getPaymentInfo(order);
  return <Badge tone={info.tone}>{info.label}</Badge>;
}

/* ===========================================================
   DASHBOARD
=========================================================== */
function Dashboard({ products, customers, orders, purchaseOrders, setTab }) {
  const validOrders = orders.filter((o) => o.status !== "Đã hủy");
  const today = new Date();
  const revenueToday = validOrders.filter((o) => isSameDay(o.date, today)).reduce((s, o) => s + o.total, 0);
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const revenueMonth = validOrders.filter((o) => new Date(o.date) >= startOfMonth).reduce((s, o) => s + o.total, 0);
  const ordersToday = validOrders.filter((o) => isSameDay(o.date, today)).length;
  const lowStock = products.filter((p) => p.quantity <= 5);
  const totalDebt = orders.reduce((s, o) => s + getOrderDebt(o), 0);
  const totalPayable = (purchaseOrders || []).reduce((s, po) => s + getPODebt(po), 0);

  const chartData = useMemo(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) { const d = daysAgo(i); const rev = validOrders.filter((o) => isSameDay(o.date, d)).reduce((s, o) => s + o.total, 0); arr.push({ day: d.toLocaleDateString("vi-VN", { weekday: "short" }), rev }); }
    return arr;
  }, [orders]);

  const topProducts = useMemo(() => {
    const map = {};
    validOrders.forEach((o) => o.items.forEach((it) => { map[it.name] = (map[it.name] || 0) + it.qty; }));
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [orders]);

  const recentOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const custMap = Object.fromEntries(customers.map((c) => [c.id, c.name]));

  return (
    <div>
      <PageHeader module="dashboard" eyebrow="TRANG CHỦ" title="Tổng quan cửa hàng" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 22 }}>
        <StatCard label="Doanh thu hôm nay" value={fmtVND(revenueToday)} icon={<TrendingUp size={15} />} mod="products" />
        <StatCard label="Doanh thu tháng này" value={fmtVND(revenueMonth)} icon={<BarChart3 size={15} />} mod="reports" />
        <StatCard label="Đơn hàng hôm nay" value={ordersToday} icon={<ShoppingCart size={15} />} mod="orders" />
        <div onClick={() => setTab("products")} style={{ cursor: "pointer" }}>
          <StatCard label="Sản phẩm sắp hết" value={lowStock.length} icon={<AlertTriangle size={15} />} mod="customers" />
        </div>
        <div onClick={() => setTab("customers")} style={{ cursor: "pointer" }}>
          <StatCard label="Tổng công nợ phải thu" value={fmtVND(totalDebt)} icon={<ClipboardCheck size={15} />} mod="customers" />
        </div>
        <div onClick={() => setTab("purchasing")} style={{ cursor: "pointer" }}>
          <StatCard label="Công nợ phải trả NCC" value={fmtVND(totalPayable)} icon={<Truck size={15} />} mod="purchasing" />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Doanh thu 7 ngày qua</div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={C.border} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: C.muted, fontFamily: "Inter" }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: C.muted, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000000 ? (v / 1000000).toFixed(1) + "tr" : v)} />
                <Tooltip formatter={(v) => fmtVND(v)} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                <Line type="monotone" dataKey="rev" stroke={C.mint} strokeWidth={2.5} dot={{ r: 3, fill: C.mint }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Sản phẩm bán chạy</div>
          {topProducts.length === 0 ? <div style={{ color: C.muted, fontSize: 13.5, padding: "20px 0" }}>Chưa có dữ liệu.</div> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
              {topProducts.map(([name, qty]) => {
                const max = topProducts[0][1];
                return (
                  <div key={name}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                      <span style={{ fontWeight: 500 }}>{name}</span>
                      <span className="num" style={{ color: C.muted }}>{qty}</span>
                    </div>
                    <div style={{ height: 6, background: C.inkFaint, borderRadius: 4 }}><div style={{ height: 6, width: `${(qty / max) * 100}%`, background: C.mint, borderRadius: 4 }} /></div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Đơn hàng gần đây</div>
          {recentOrders.length === 0 ? <EmptyState icon={<ShoppingCart size={32} />} title="Chưa có đơn hàng" hint="Tạo đơn hàng đầu tiên ở mục Đơn hàng." /> : (
            <table><tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td className="num" style={{ padding: "9px 4px", fontSize: 13, color: C.gold, fontWeight: 700 }}>{o.code}</td>
                  <td style={{ padding: "9px 4px", fontSize: 13 }}>{custMap[o.customerId] || "Khách lẻ"}</td>
                  <td style={{ padding: "9px 4px", fontSize: 12.5, color: C.muted }}>{fmtDate(o.date)}</td>
                  <td style={{ padding: "9px 4px" }}><StatusBadge status={o.status} /></td>
                  <td className="num" style={{ padding: "9px 4px", fontSize: 13, fontWeight: 700, textAlign: "right" }}>{fmtVND(o.total)}</td>
                </tr>
              ))}
            </tbody></table>
          )}
        </div>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Cảnh báo tồn kho</div>
          {lowStock.length === 0 ? <div style={{ color: C.muted, fontSize: 13.5, padding: "20px 0" }}>Tất cả sản phẩm còn đủ hàng.</div> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              {lowStock.map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: C.coralSoft, borderRadius: 8, borderLeft: `3px solid ${C.coral}` }}>
                  <span style={{ fontSize: 13 }}>{p.name}</span>
                  <span className="num" style={{ fontSize: 12.5, color: C.coral, fontWeight: 800 }}>còn {p.quantity} {p.unit}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===========================================================
   PRODUCTS
=========================================================== */
function ProductsPage({ products, persist, showToast }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const filtered = products.filter((p) => (p.name + p.sku + p.category).toLowerCase().includes(search.toLowerCase()));
  const openAdd = () => setModal({ mode: "add", data: { name: "", sku: "", category: "", price: "", cost: "", quantity: "", unit: "cái", image: "" } });
  const openEdit = (p) => setModal({ mode: "edit", data: { ...p } });

  const save = async (data) => {
    const clean = { ...data, price: Number(data.price) || 0, cost: Number(data.cost) || 0, quantity: Number(data.quantity) || 0 };
    if (!clean.name.trim()) { showToast("Vui lòng nhập tên sản phẩm", "coral"); return; }
    if (modal.mode === "add") { await persist([...products, { ...clean, id: uid() }]); showToast("Đã thêm sản phẩm mới"); }
    else { await persist(products.map((p) => (p.id === clean.id ? clean : p))); showToast("Đã cập nhật sản phẩm"); }
    setModal(null);
  };
  const doDelete = async (id) => { await persist(products.filter((p) => p.id !== id)); setConfirmDelete(null); showToast("Đã xoá sản phẩm", "coral"); };

  const doImport = async (rows) => {
    let addCount = 0, updateCount = 0;
    const updateMap = {};
    const toAdd = [];
    rows.filter((r) => r.valid).forEach((r) => {
      const existing = r.sku ? products.find((p) => p.sku && p.sku.toLowerCase() === r.sku.toLowerCase()) : null;
      if (existing) {
        updateMap[existing.id] = {
          ...existing,
          name: r.name || existing.name,
          category: r.category || existing.category,
          price: r.price || existing.price,
          cost: r.cost || existing.cost,
          quantity: r.quantity || existing.quantity,
          unit: r.unit || existing.unit,
        };
        updateCount++;
      } else {
        toAdd.push({ id: uid(), name: r.name, sku: r.sku, category: r.category, price: r.price, cost: r.cost, quantity: r.quantity, unit: r.unit });
        addCount++;
      }
    });
    const next = products.map((p) => updateMap[p.id] || p).concat(toAdd);
    await persist(next);
    showToast(`Đã thêm ${addCount} sản phẩm mới, cập nhật ${updateCount} sản phẩm`);
    setShowImport(false);
  };

  return (
    <div>
      <PageHeader
        module="products" eyebrow="KHO HÀNG" title="Sản phẩm"
        action={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="ghost" onClick={downloadProductTemplate}><Download size={15} /> Tải file mẫu</Button>
            <Button variant="ghost" onClick={() => setShowImport(true)}><Upload size={15} /> Nhập hàng loạt</Button>
            <Button variant="accent" onClick={openAdd}><Plus size={16} /> Thêm sản phẩm</Button>
          </div>
        }
      />
      <div style={{ position: "relative", maxWidth: 340, marginBottom: 16 }}>
        <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
        <input placeholder="Tìm theo tên, mã SKU, danh mục…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? <EmptyState icon={<Package size={32} />} title="Không có sản phẩm" hint={search ? "Thử tìm với từ khoá khác." : "Thêm sản phẩm đầu tiên của bạn."} /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr style={{ background: C.paperAlt }}>
                {["", "Sản phẩm", "SKU", "Danh mục", "Giá bán", "Tồn kho", ""].map((h, i) => (
                  <th key={i} style={{ padding: "11px 14px", textAlign: i >= 4 && i < 6 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, letterSpacing: 0.4, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: "10px 0 10px 14px" }}>
                      <div style={{ width: 38, height: 38, borderRadius: 8, background: C.paperAlt, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {p.image ? <img src={p.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <ImageIcon size={16} color={C.borderStrong} />}
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 500 }}>{p.name}</td>
                    <td className="num" style={{ padding: "12px 14px", color: C.muted, fontSize: 13 }}>{p.sku}</td>
                    <td style={{ padding: "12px 14px" }}><Badge tone="mint">{p.category || "—"}</Badge></td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700 }}>{fmtVND(p.price)}</td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right" }}>
                      <span style={{ color: p.quantity <= 5 ? C.coral : C.text, fontWeight: p.quantity <= 5 ? 800 : 400 }}>{p.quantity}</span>
                      <span style={{ color: C.muted, fontSize: 12 }}> {p.unit}</span>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <IconBtn onClick={() => openEdit(p)} title="Sửa"><Pencil size={14} /></IconBtn>
                        <IconBtn onClick={() => setConfirmDelete(p)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modal && (
        <Modal title={modal.mode === "add" ? "Thêm sản phẩm" : "Sửa sản phẩm"} onClose={() => setModal(null)} accent={C.mint}>
          <ProductForm data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá sản phẩm?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>Bạn có chắc muốn xoá <strong>{confirmDelete.name}</strong>? Hành động này không thể hoàn tác.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}

      {showImport && (
        <Modal title="Nhập sản phẩm hàng loạt" onClose={() => setShowImport(false)} width={680} accent={C.mint}>
          <ImportModal onCancel={() => setShowImport(false)} onConfirm={doImport} />
        </Modal>
      )}
    </div>
  );
}

function ImportModal({ onCancel, onConfirm }) {
  const [rows, setRows] = useState(null); // null = chưa chọn file
  const [fileName, setFileName] = useState("");
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setParsing(true);
    setError("");
    try {
      const parsed = await parseProductFile(file);
      if (parsed.length === 0) { setError("File không có dữ liệu sản phẩm nào."); setParsing(false); return; }
      setRows(parsed);
      setFileName(file.name);
    } catch (e) {
      setError("Không đọc được file. Hãy dùng file .xlsx hoặc .csv đúng định dạng file mẫu.");
    }
    setParsing(false);
  };

  const validRows = rows ? rows.filter((r) => r.valid) : [];
  const invalidCount = rows ? rows.length - validRows.length : 0;

  // Bước 1: chưa chọn file — vùng kéo-thả / chọn file
  if (!rows) {
    return (
      <div>
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); }}
          style={{
            border: `2px dashed ${C.borderStrong}`, borderRadius: 12, padding: "40px 20px",
            textAlign: "center", cursor: "pointer", background: C.paperAlt,
          }}
        >
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files?.[0])} />
          {parsing ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, color: C.inkSoft }}>
              <Loader2 size={26} className="spin" />
              <span style={{ fontSize: 14 }}>Đang đọc file…</span>
            </div>
          ) : (
            <>
              <FileSpreadsheet size={32} color={C.mint} style={{ marginBottom: 10 }} />
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15.5, color: C.ink, marginBottom: 4 }}>
                Chọn hoặc kéo thả file vào đây
              </div>
              <div style={{ fontSize: 13, color: C.muted }}>Hỗ trợ file .xlsx hoặc .csv</div>
            </>
          )}
        </div>
        {error && <div style={{ marginTop: 12, color: C.coral, fontSize: 13.5, background: C.coralSoft, padding: "9px 12px", borderRadius: 8 }}>{error}</div>}
        <div style={{ marginTop: 16, padding: "12px 14px", background: C.mintSoft, borderRadius: 10, fontSize: 13, color: C.inkSoft, lineHeight: 1.6 }}>
          File cần có các cột: <strong>Tên sản phẩm</strong> (bắt buộc), Mã SKU, Danh mục, Giá vốn, Giá bán, Số lượng tồn, Đơn vị tính.
          Nếu Mã SKU trùng với sản phẩm đã có, sản phẩm đó sẽ được <strong>cập nhật</strong> thay vì tạo mới.
          Chưa có file? Bấm <strong>"Tải file mẫu"</strong> ở trang Sản phẩm để lấy khung sẵn.
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        </div>
      </div>
    );
  }

  // Bước 2: xem trước kết quả đọc file trước khi xác nhận nhập
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <button onClick={() => { setRows(null); setFileName(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: C.inkSoft, display: "flex", alignItems: "center" }}>
          <ArrowLeft size={17} />
        </button>
        <div style={{ fontSize: 13.5, color: C.muted }}>Đã đọc file <strong style={{ color: C.ink }}>{fileName}</strong></div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <div style={{ flex: 1, background: C.mintSoft, borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <CheckCircle2 size={17} color={C.mint} />
          <span style={{ fontSize: 13.5, color: C.ink }}><strong className="num">{validRows.length}</strong> dòng hợp lệ</span>
        </div>
        {invalidCount > 0 && (
          <div style={{ flex: 1, background: C.coralSoft, borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <XCircle size={17} color={C.coral} />
            <span style={{ fontSize: 13.5, color: C.ink }}><strong className="num">{invalidCount}</strong> dòng thiếu tên, sẽ bị bỏ qua</span>
          </div>
        )}
      </div>

      <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", maxHeight: 320, overflowY: "auto" }}>
        <table>
          <thead style={{ position: "sticky", top: 0 }}>
            <tr style={{ background: C.paperAlt }}>
              {["", "Tên sản phẩm", "SKU", "Danh mục", "Giá vốn", "Giá bán", "Tồn", "ĐVT"].map((h, i) => (
                <th key={i} style={{ padding: "8px 10px", textAlign: "left", fontSize: 11, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${C.border}`, opacity: r.valid ? 1 : 0.5 }}>
                <td style={{ padding: "7px 10px" }}>{r.valid ? <CheckCircle2 size={14} color={C.mint} /> : <XCircle size={14} color={C.coral} />}</td>
                <td style={{ padding: "7px 10px", fontSize: 13 }}>{r.name || "—"}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5, color: C.muted }}>{r.sku || "—"}</td>
                <td style={{ padding: "7px 10px", fontSize: 12.5 }}>{r.category || "—"}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5 }}>{fmtVND(r.cost)}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5 }}>{fmtVND(r.price)}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5 }}>{r.quantity}</td>
                <td style={{ padding: "7px 10px", fontSize: 12.5 }}>{r.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" disabled={validRows.length === 0} onClick={() => onConfirm(rows)}>
          <Upload size={14} /> Nhập {validRows.length} sản phẩm
        </Button>
      </div>
    </div>
  );
}

function ProductForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const handleImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await resizeImageFile(file);
      setF({ ...f, image: dataUrl });
    } catch (e) { /* bỏ qua lỗi đọc ảnh */ }
    setUploading(false);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Ảnh sản phẩm">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            onClick={() => fileRef.current?.click()}
            style={{ width: 72, height: 72, borderRadius: 10, background: C.paperAlt, border: `1.5px dashed ${C.borderStrong}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", flexShrink: 0 }}
          >
            {uploading ? <Loader2 size={20} className="spin" color={C.muted} />
              : f.image ? <img src={f.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <ImagePlus size={22} color={C.muted} />}
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleImage(e.target.files?.[0])} />
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Button variant="ghost" onClick={() => fileRef.current?.click()} style={{ padding: "6px 12px", fontSize: 12.5 }}>
              <ImagePlus size={13} /> {f.image ? "Đổi ảnh" : "Tải ảnh lên"}
            </Button>
            {f.image && (
              <button type="button" onClick={() => setF({ ...f, image: "" })} style={{ background: "none", border: "none", color: C.coral, fontSize: 12, cursor: "pointer", padding: 0, textAlign: "left" }}>
                Xoá ảnh
              </button>
            )}
          </div>
        </div>
      </Field>
      <Field label="Tên sản phẩm"><input style={inputStyle} value={f.name} onChange={set("name")} autoFocus /></Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Mã SKU"><input style={inputStyle} value={f.sku} onChange={set("sku")} /></Field>
        <Field label="Danh mục"><input style={inputStyle} value={f.category} onChange={set("category")} /></Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Giá vốn (₫)"><input type="number" style={inputStyle} value={f.cost} onChange={set("cost")} /></Field>
        <Field label="Giá bán (₫)"><input type="number" style={inputStyle} value={f.price} onChange={set("price")} /></Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Số lượng tồn"><input type="number" style={inputStyle} value={f.quantity} onChange={set("quantity")} /></Field>
        <Field label="Đơn vị tính"><input style={inputStyle} value={f.unit} onChange={set("unit")} placeholder="cây, quyển, hộp…" /></Field>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}

/* ===========================================================
   ORDERS
=========================================================== */
function OrdersPage({ orders, persist, products, persistProducts, customers, promotions, showToast }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [showNew, setShowNew] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmountInput, setPaymentAmountInput] = useState("");
  const [returnOrder, setReturnOrder] = useState(null);
  const custMap = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  const custObjMap = Object.fromEntries(customers.map((c) => [c.id, c]));
  const filtered = orders.filter((o) => statusFilter === "Tất cả" || o.status === statusFilter).filter((o) => (o.code + (custMap[o.customerId] || "")).toLowerCase().includes(search.toLowerCase())).sort((a, b) => new Date(b.date) - new Date(a.date));

  const createOrder = async (draft) => {
    const subtotal = draft.items.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = draft.discount || 0;
    const total = Math.max(0, subtotal - discount);
    const paidAmount = Math.max(0, Math.min(Number(draft.paidAmount) || 0, total));
    const payments = paidAmount > 0 ? [{ id: uid(), date: todayISO(), amount: paidAmount, note: paidAmount >= total ? "Thanh toán đủ khi mua" : "Thanh toán một phần khi mua" }] : [];
    const newOrder = { id: uid(), code: "DH" + Math.floor(100000 + Math.random() * 900000), customerId: draft.customerId, date: todayISO(), items: draft.items, subtotal, promoCode: draft.promoCode || "", discount, total, status: "Hoàn thành", note: draft.note || "", channel: "Tại quầy", payments };
    const nextProducts = products.map((p) => { const it = draft.items.find((i) => i.productId === p.id); return it ? { ...p, quantity: Math.max(0, p.quantity - it.qty) } : p; });
    await persistProducts(nextProducts);
    await persist([newOrder, ...orders]);
    showToast(paidAmount < total ? `Đã tạo đơn ${newOrder.code} — còn nợ ${fmtVND(total - paidAmount)}` : "Đã tạo đơn hàng " + newOrder.code);
    setShowNew(false);
  };
  const updateStatus = async (order, status) => { await persist(orders.map((o) => (o.id === order.id ? { ...o, status } : o))); showToast("Đã cập nhật trạng thái đơn " + order.code); setViewOrder(null); };
  const recordPayment = async (order, amount) => {
    if (!amount || amount <= 0) return;
    const payment = { id: uid(), date: todayISO(), amount, note: "Thanh toán công nợ" };
    const nextOrders = orders.map((o) => (o.id === order.id ? { ...o, payments: [...(o.payments || []), payment] } : o));
    await persist(nextOrders);
    setViewOrder(nextOrders.find((o) => o.id === order.id));
    showToast(`Đã ghi nhận thanh toán ${fmtVND(amount)}`);
    setShowPaymentForm(false); setPaymentAmountInput("");
  };
  const doDelete = async (order) => { await persist(orders.filter((o) => o.id !== order.id)); setConfirmDelete(null); showToast("Đã xoá đơn hàng", "coral"); };

  return (
    <div>
      <PageHeader module="orders" eyebrow="BÁN HÀNG" title="Đơn hàng" action={<Button variant="accent" onClick={() => setShowNew(true)}><Plus size={16} /> Tạo đơn hàng</Button>} />
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: 300 }}>
          <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
          <input placeholder="Tìm theo mã đơn, khách hàng…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...inputStyle, width: 170 }}>
          {["Tất cả", "Hoàn thành", "Đang xử lý", "Đã hủy"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? <EmptyState icon={<ShoppingCart size={32} />} title="Không có đơn hàng" hint="Tạo đơn hàng mới để bắt đầu bán hàng." /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr style={{ background: C.paperAlt }}>
                {["Mã đơn", "Khách hàng", "Kênh", "Ngày", "SL sản phẩm", "Tổng tiền", "Trạng thái", "Thanh toán", ""].map((h, i) => (
                  <th key={i} style={{ padding: "11px 14px", textAlign: i === 5 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id} style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer" }} onClick={() => { setViewOrder(o); setShowPaymentForm(false); setPaymentAmountInput(""); }}>
                    <td className="num" style={{ padding: "12px 14px", fontWeight: 700, color: C.gold }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        {o.code}
                        {(o.returns || []).length > 0 && <RotateCcw size={12} color={C.coral} />}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px" }}>{custMap[o.customerId] || "Khách lẻ"}</td>
                    <td style={{ padding: "12px 14px" }}><ChannelBadge channel={o.channel} /></td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{fmtDate(o.date)}</td>
                    <td className="num" style={{ padding: "12px 14px" }}>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700 }}>{fmtVND(o.total)}</td>
                    <td style={{ padding: "12px 14px" }}><StatusBadge status={o.status} /></td>
                    <td style={{ padding: "12px 14px" }}><PaymentBadge order={o} /></td>
                    <td style={{ padding: "12px 14px" }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <IconBtn onClick={() => setInvoiceOrder(o)} title="In hoá đơn"><Printer size={14} /></IconBtn>
                        <IconBtn onClick={() => setConfirmDelete(o)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showNew && (
        <Modal title="Tạo đơn hàng mới" onClose={() => setShowNew(false)} width={620} accent={C.gold}>
          <NewOrderForm products={products} customers={customers} promotions={promotions} onCancel={() => setShowNew(false)} onCreate={createOrder} />
        </Modal>
      )}
      {viewOrder && (
        <Modal title={`Đơn hàng ${viewOrder.code}`} onClose={() => { setViewOrder(null); setShowPaymentForm(false); setPaymentAmountInput(""); }} width={480} accent={C.gold}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <div style={{ fontSize: 13.5, color: C.muted }}>Khách hàng</div>
            <ChannelBadge channel={viewOrder.channel} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{custMap[viewOrder.customerId] || "Khách lẻ"}</div>
          {viewOrder.address && (
            <div style={{ fontSize: 13, color: C.muted, marginTop: -10, marginBottom: 14, display: "flex", gap: 5 }}>
              <MapPin size={13} style={{ marginTop: 2, flexShrink: 0 }} /> {viewOrder.address}
            </div>
          )}
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Sản phẩm</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 14 }}>
            {viewOrder.items.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 13.5 }}>
                <span>{it.name} <span className="num" style={{ color: C.muted }}>× {it.qty}</span></span>
                <span className="num" style={{ fontWeight: 700 }}>{fmtVND(it.price * it.qty)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, borderTop: `1px solid ${C.border}`, fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint }}>{fmtVND(viewOrder.total)}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <div style={{ fontSize: 13.5, color: C.muted }}>Thanh toán</div>
            <PaymentBadge order={viewOrder} />
          </div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 10, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span style={{ color: C.muted }}>Đã thu</span><span className="num" style={{ fontWeight: 700, color: C.mint }}>{fmtVND(getOrderPaid(viewOrder))}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: C.muted }}>Còn nợ</span><span className="num" style={{ fontWeight: 700, color: getOrderDebt(viewOrder) > 0 ? C.coral : C.text }}>{fmtVND(getOrderDebt(viewOrder))}</span></div>
            {(viewOrder.payments || []).length > 0 && (
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px dashed ${C.border}`, display: "flex", flexDirection: "column", gap: 4 }}>
                {viewOrder.payments.map((p) => (
                  <div key={p.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted }}>
                    <span>{fmtDate(p.date)} · {p.note}</span>
                    <span className="num">{fmtVND(p.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {getOrderDebt(viewOrder) > 0 && (
            showPaymentForm ? (
              <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
                <input type="number" autoFocus style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(getOrderDebt(viewOrder))}`} value={paymentAmountInput} onChange={(e) => setPaymentAmountInput(e.target.value)} />
                <Button variant="accent" onClick={() => recordPayment(viewOrder, Math.min(Number(paymentAmountInput) || 0, getOrderDebt(viewOrder)))}>Lưu</Button>
                <Button variant="ghost" onClick={() => { setShowPaymentForm(false); setPaymentAmountInput(""); }}>Huỷ</Button>
              </div>
            ) : (
              <Button variant="ghost" onClick={() => setShowPaymentForm(true)} style={{ width: "100%", justifyContent: "center", marginBottom: 18 }}>
                <ClipboardCheck size={14} /> Ghi nhận thanh toán
              </Button>
            )
          )}
          {(viewOrder.returns || []).length > 0 && (
            <>
              <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Lịch sử trả / đổi hàng</div>
              <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 14 }}>
                {viewOrder.returns.map((r, i) => (
                  <div key={r.id} style={{ padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 12.5 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontWeight: 700, color: C.coral }}>{r.type} · {fmtDate(r.date)}</span>
                      <span className="num" style={{ fontWeight: 700, color: r.netAdjustment > 0 ? C.coral : C.mint }}>{r.netAdjustment > 0 ? "+" : ""}{fmtVND(r.netAdjustment)}</span>
                    </div>
                    <div style={{ color: C.muted }}>
                      Trả lại: {r.items.map((it) => `${it.name} ×${it.qty}`).join(", ")}
                      {r.exchangeItems?.length > 0 && <> · Đổi lấy: {r.exchangeItems.map((it) => `${it.name} ×${it.qty}`).join(", ")}</>}
                    </div>
                    {r.note && <div style={{ color: C.muted, fontStyle: "italic", marginTop: 2 }}>{r.note}</div>}
                  </div>
                ))}
              </div>
            </>
          )}
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Trạng thái</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
            {["Đang xử lý", "Hoàn thành", "Đã hủy"].map((s) => (
              <button key={s} onClick={() => updateStatus(viewOrder, s)} style={{ border: `1px solid ${viewOrder.status === s ? C.ink : C.border}`, background: viewOrder.status === s ? C.ink : C.paper, color: viewOrder.status === s ? "#fff" : C.inkSoft, borderRadius: 8, padding: "7px 12px", fontSize: 13, cursor: "pointer", fontWeight: 700 }}>{s}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {viewOrder.status !== "Đã hủy" && (
              <Button variant="ghost" onClick={() => setReturnOrder(viewOrder)} style={{ flex: 1, justifyContent: "center" }}>
                <RotateCcw size={14} /> Trả / đổi hàng
              </Button>
            )}
            <Button variant="ghost" onClick={() => { setInvoiceOrder(viewOrder); setViewOrder(null); }} style={{ flex: 1, justifyContent: "center" }}>
              <Printer size={14} /> In hoá đơn
            </Button>
          </div>
        </Modal>
      )}
      {returnOrder && (
        <ReturnModal
          order={returnOrder} products={products} persistProducts={persistProducts}
          orders={orders} persistOrders={persist}
          onClose={(updated) => { setReturnOrder(null); if (updated) setViewOrder(updated); }}
          showToast={showToast}
        />
      )}
      {invoiceOrder && (
        <InvoiceModal order={invoiceOrder} customer={custObjMap[invoiceOrder.customerId]} onClose={() => setInvoiceOrder(null)} />
      )}
      {confirmDelete && (
        <Modal title="Xoá đơn hàng?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>Xoá đơn <strong>{confirmDelete.code}</strong>? Lưu ý: tồn kho sẽ không được hoàn lại tự động.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function InvoiceModal({ order, customer, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(20,33,61,0.5)", zIndex: 150, display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "24px 16px" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: 720, maxWidth: "100%", borderRadius: 12, boxShadow: "0 24px 64px rgba(20,33,61,0.28)" }}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: "#fff", borderRadius: "12px 12px 0 0" }}>
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 16, color: C.ink }}>Hoá đơn bán hàng</div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" onClick={onClose}>Đóng</Button>
            <Button variant="accent" onClick={() => window.print()}><Printer size={14} /> In hoá đơn</Button>
          </div>
        </div>

        <div className="print-area" style={{ padding: "30px 34px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <img src={LOGO_DATA_URI} alt="VPP Minh Kim" style={{ width: 50, height: 50, borderRadius: "50%", flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 16.5, color: C.ink }}>VPP MINH KIM</div>
                <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.6 }}>243 Hồng Thái, Lâm Đồng<br />ĐT: 0917 365 625</div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 18, color: C.ink, letterSpacing: 0.3 }}>HOÁ ĐƠN BÁN HÀNG</div>
              <div className="num" style={{ fontSize: 13, color: C.gold, fontWeight: 700, marginTop: 4 }}>{order.code}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Ngày {fmtDate(order.date)}</div>
            </div>
          </div>

          <div style={{ borderTop: `1px dashed ${C.borderStrong}`, marginBottom: 18 }} />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20, fontSize: 13 }}>
            <div>
              <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, marginBottom: 3, letterSpacing: 0.4 }}>KHÁCH HÀNG</div>
              <div style={{ fontWeight: 600 }}>{customer?.name || "Khách lẻ"}</div>
              {customer?.phone && <div style={{ color: C.muted, fontSize: 12.5 }}>{customer.phone}</div>}
              {(order.address || customer?.address) && <div style={{ color: C.muted, fontSize: 12.5 }}>{order.address || customer.address}</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, marginBottom: 3, letterSpacing: 0.4 }}>KÊNH BÁN</div>
              <div style={{ fontSize: 13 }}>{order.channel === "Website online" ? "Website online" : "Tại quầy"}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr style={{ borderBottom: `2px solid ${C.ink}` }}>
                <th style={{ textAlign: "left", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>STT</th>
                <th style={{ textAlign: "left", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>Sản phẩm</th>
                <th className="num" style={{ textAlign: "right", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>SL</th>
                <th className="num" style={{ textAlign: "right", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>Đơn giá</th>
                <th className="num" style={{ textAlign: "right", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "7px 4px", fontSize: 13 }}>{i + 1}</td>
                  <td style={{ padding: "7px 4px", fontSize: 13 }}>{it.name}</td>
                  <td className="num" style={{ padding: "7px 4px", fontSize: 13, textAlign: "right" }}>{it.qty}</td>
                  <td className="num" style={{ padding: "7px 4px", fontSize: 13, textAlign: "right" }}>{fmtVND(it.price)}</td>
                  <td className="num" style={{ padding: "7px 4px", fontSize: 13, textAlign: "right", fontWeight: 700 }}>{fmtVND(it.price * it.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}>
            <div style={{ width: 240, display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700, padding: "10px 0", borderTop: `2px solid ${C.ink}` }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint }}>{fmtVND(order.total)}</span>
            </div>
          </div>
          <div style={{ fontSize: 12.5, fontStyle: "italic", color: C.muted, marginBottom: 30, textAlign: "right" }}>
            Bằng chữ: {numberToVietnameseWords(order.total)}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, fontSize: 12.5, textAlign: "center" }}>
            <div>
              <div style={{ fontWeight: 700, color: C.ink, marginBottom: 54 }}>Người mua hàng</div>
              <div style={{ color: C.muted }}>(Ký, ghi rõ họ tên)</div>
            </div>
            <div>
              <div style={{ fontWeight: 700, color: C.ink, marginBottom: 54 }}>Người bán hàng</div>
              <div style={{ color: C.muted }}>(Ký, ghi rõ họ tên)</div>
            </div>
          </div>

          <div style={{ textAlign: "center", fontSize: 12, color: C.muted, marginTop: 26, borderTop: `1px dashed ${C.borderStrong}`, paddingTop: 14 }}>
            Cảm ơn quý khách đã mua hàng tại VPP Minh Kim — Đồng hành cùng tri thức!
          </div>
        </div>
      </div>
    </div>
  );
}

function NewOrderForm({ products, customers, promotions, onCancel, onCreate }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [lines, setLines] = useState([]);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");
  const [payMode, setPayMode] = useState("full"); // full | partial | debt
  const [partialAmount, setPartialAmount] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const addLine = () => {
    if (!pick) return;
    const p = products.find((x) => x.id === pick);
    if (!p) return;
    if (lines.find((l) => l.productId === p.id)) setLines(lines.map((l) => l.productId === p.id ? { ...l, qty: Math.min(l.qty + 1, p.quantity) } : l));
    else setLines([...lines, { productId: p.id, name: p.name, price: p.price, qty: 1, maxQty: p.quantity }]);
    setPick("");
  };
  const changeQty = (id, delta) => setLines(lines.map((l) => l.productId !== id ? l : { ...l, qty: Math.max(1, Math.min(l.qty + delta, l.maxQty)) }));
  const removeLine = (id) => setLines(lines.filter((l) => l.productId !== id));
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = computeDiscount(appliedPromo, subtotal);
  const total = subtotal - discount;
  const availableProducts = products.filter((p) => p.quantity > 0);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const found = promotions.find((p) => p.code === code && p.active);
    if (!found) { setPromoError("Mã không hợp lệ hoặc đã hết hiệu lực"); setAppliedPromo(null); return; }
    setAppliedPromo(found); setPromoError("");
  };

  return (
    <div>
      <Field label="Khách hàng">
        <select style={inputStyle} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Khách lẻ</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Thêm sản phẩm">
        <div style={{ display: "flex", gap: 8 }}>
          <select style={inputStyle} value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">— Chọn sản phẩm —</option>
            {availableProducts.map((p) => <option key={p.id} value={p.id}>{p.name} · còn {p.quantity} · {fmtVND(p.price)}</option>)}
          </select>
          <Button variant="ghost" onClick={addLine} style={{ flexShrink: 0 }}><Plus size={15} /></Button>
        </div>
      </Field>
      {lines.length > 0 && (
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
          {lines.map((l, i) => (
            <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
              <div style={{ flex: 1, fontSize: 13.5 }}>{l.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <IconBtn onClick={() => changeQty(l.productId, -1)} title="Giảm"><Minus size={12} /></IconBtn>
                <span className="num" style={{ width: 26, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                <IconBtn onClick={() => changeQty(l.productId, 1)} title="Tăng"><Plus size={12} /></IconBtn>
              </div>
              <div className="num" style={{ width: 96, textAlign: "right", fontWeight: 700, fontSize: 13.5 }}>{fmtVND(l.price * l.qty)}</div>
              <IconBtn onClick={() => removeLine(l.productId)} title="Xoá" tone="coral"><X size={13} /></IconBtn>
            </div>
          ))}
          <div style={{ padding: "10px 12px", background: C.paperAlt }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}><span style={{ color: C.muted }}>Tạm tính</span><span className="num">{fmtVND(subtotal)}</span></div>
            {appliedPromo && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3, color: C.olive }}>
                <span>Giảm giá ({appliedPromo.code})</span><span className="num">−{fmtVND(discount)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 6, borderTop: `1px dashed ${C.borderStrong}` }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint, fontSize: 16 }}>{fmtVND(total)}</span>
            </div>
          </div>
        </div>
      )}
      <Field label="Mã giảm giá (tuỳ chọn)">
        {appliedPromo ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.oliveSoft, borderRadius: 8, padding: "8px 12px" }}>
            <span style={{ fontSize: 13, color: C.olive, fontWeight: 700 }}>{appliedPromo.code} đã áp dụng</span>
            <button type="button" onClick={() => { setAppliedPromo(null); setPromoInput(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: C.coral, fontSize: 12.5 }}>Bỏ mã</button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <input style={{ ...inputStyle, textTransform: "uppercase" }} value={promoInput} onChange={(e) => { setPromoInput(e.target.value); setPromoError(""); }} placeholder="Nhập mã…" />
            <Button variant="ghost" onClick={applyPromo}>Áp dụng</Button>
          </div>
        )}
        {promoError && <div style={{ color: C.coral, fontSize: 12, marginTop: 5 }}>{promoError}</div>}
      </Field>
      <Field label="Thanh toán">
        <div style={{ display: "flex", gap: 8, marginBottom: payMode === "partial" ? 10 : 0 }}>
          {[
            { id: "full", label: "Đã thanh toán đủ" },
            { id: "partial", label: "Thanh toán một phần" },
            { id: "debt", label: "Ghi nợ (chưa trả)" },
          ].map((opt) => (
            <button key={opt.id} type="button" onClick={() => setPayMode(opt.id)} style={{
              flex: 1, border: `1px solid ${payMode === opt.id ? C.ink : C.border}`,
              background: payMode === opt.id ? C.ink : C.paper, color: payMode === opt.id ? "#fff" : C.inkSoft,
              borderRadius: 8, padding: "8px 6px", fontSize: 12.5, fontWeight: 700, cursor: "pointer",
            }}>{opt.label}</button>
          ))}
        </div>
        {payMode === "partial" && (
          <input type="number" style={{ ...inputStyle, marginTop: 4 }} value={partialAmount} onChange={(e) => setPartialAmount(e.target.value)} placeholder={`Số tiền khách trả trước (tối đa ${fmtVND(total)})`} />
        )}
        {payMode === "debt" && (
          <div style={{ fontSize: 12.5, color: C.coral, background: C.coralSoft, borderRadius: 8, padding: "8px 10px", marginTop: 4 }}>
            Đơn này sẽ ghi nợ toàn bộ <strong className="num">{fmtVND(total)}</strong> cho khách hàng.
          </div>
        )}
      </Field>
      <Field label="Ghi chú (tuỳ chọn)"><input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ví dụ: giao hàng buổi chiều" /></Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button
          variant="accent" disabled={lines.length === 0}
          onClick={() => {
            const paidAmount = payMode === "full" ? total : payMode === "partial" ? Number(partialAmount) || 0 : 0;
            onCreate({ customerId, items: lines.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })), note, paidAmount, discount, promoCode: appliedPromo?.code || "" });
          }}
        >
          <Save size={14} /> Tạo đơn hàng
        </Button>
      </div>
    </div>
  );
}

/* ===========================================================
   CUSTOMERS
=========================================================== */
/* ===========================================================
   TRẢ HÀNG / ĐỔI HÀNG
=========================================================== */
function ReturnModal({ order, products, persistProducts, orders, persistOrders, onClose, showToast }) {
  const [returnQtys, setReturnQtys] = useState({});
  const [exchangeMode, setExchangeMode] = useState(false);
  const [exchangeLines, setExchangeLines] = useState([]);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");

  const alreadyReturnedMap = useMemo(() => {
    const map = {};
    (order.returns || []).forEach((r) => r.items.forEach((it) => { map[it.productId] = (map[it.productId] || 0) + it.qty; }));
    return map;
  }, [order]);

  const lines = order.items.map((it) => {
    const already = alreadyReturnedMap[it.productId] || 0;
    const maxQty = Math.max(0, it.qty - already);
    return { ...it, maxQty };
  }).filter((l) => l.maxQty > 0);

  const setQty = (productId, qty, maxQty) => setReturnQtys({ ...returnQtys, [productId]: Math.max(0, Math.min(qty, maxQty)) });
  const returnAmount = lines.reduce((s, l) => s + l.price * (returnQtys[l.productId] || 0), 0);

  const addExchangeLine = () => {
    if (!pick) return;
    const p = products.find((x) => x.id === pick);
    if (!p) return;
    if (exchangeLines.find((l) => l.productId === p.id)) setExchangeLines(exchangeLines.map((l) => l.productId === p.id ? { ...l, qty: Math.min(l.qty + 1, p.quantity) } : l));
    else setExchangeLines([...exchangeLines, { productId: p.id, name: p.name, price: p.price, qty: 1, maxQty: p.quantity }]);
    setPick("");
  };
  const changeExchangeQty = (id, delta) => setExchangeLines(exchangeLines.map((l) => l.productId !== id ? l : { ...l, qty: Math.max(1, Math.min(l.qty + delta, l.maxQty)) }));
  const removeExchangeLine = (id) => setExchangeLines(exchangeLines.filter((l) => l.productId !== id));
  const exchangeAmount = exchangeMode ? exchangeLines.reduce((s, l) => s + l.price * l.qty, 0) : 0;
  const netAdjustment = exchangeAmount - returnAmount;

  const submit = async () => {
    const itemsToReturn = lines.filter((l) => (returnQtys[l.productId] || 0) > 0).map((l) => ({ productId: l.productId, name: l.name, price: l.price, qty: returnQtys[l.productId] }));
    if (itemsToReturn.length === 0) { showToast("Chọn ít nhất một sản phẩm để trả", "coral"); return; }

    const returnRecord = {
      id: uid(), date: todayISO(),
      type: exchangeMode && exchangeLines.length > 0 ? "Đổi hàng" : "Trả hàng",
      items: itemsToReturn,
      exchangeItems: exchangeMode ? exchangeLines.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })) : [],
      returnAmount, exchangeAmount, netAdjustment, note,
    };

    const nextProducts = products.map((p) => {
      const ret = itemsToReturn.find((i) => i.productId === p.id);
      const exch = exchangeMode ? exchangeLines.find((l) => l.productId === p.id) : null;
      if (!ret && !exch) return p;
      let qty = p.quantity;
      if (ret) qty += ret.qty;
      if (exch) qty -= exch.qty;
      return { ...p, quantity: Math.max(0, qty) };
    });
    await persistProducts(nextProducts);

    const updatedOrder = { ...order, returns: [...(order.returns || []), returnRecord], total: Math.max(0, order.total + netAdjustment) };
    await persistOrders(orders.map((o) => (o.id === order.id ? updatedOrder : o)));
    showToast(returnRecord.type === "Đổi hàng" ? "Đã ghi nhận đổi hàng" : "Đã ghi nhận trả hàng");
    onClose(updatedOrder);
  };

  return (
    <Modal title={`Trả / đổi hàng — ${order.code}`} onClose={() => onClose(null)} width={600} accent={C.coral}>
      {lines.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "10px 0" }}>Tất cả sản phẩm trong đơn này đã được trả hết trước đó.</div>
      ) : (
        <>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Chọn sản phẩm và số lượng cần trả lại</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
            {lines.map((l, i) => (
              <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5 }}>{l.name}</div>
                  <div style={{ fontSize: 11.5, color: C.muted }}>Đã mua {l.qty} · tối đa trả {l.maxQty}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <IconBtn onClick={() => setQty(l.productId, (returnQtys[l.productId] || 0) - 1, l.maxQty)} title="Giảm"><Minus size={12} /></IconBtn>
                  <span className="num" style={{ width: 24, textAlign: "center", fontSize: 13 }}>{returnQtys[l.productId] || 0}</span>
                  <IconBtn onClick={() => setQty(l.productId, (returnQtys[l.productId] || 0) + 1, l.maxQty)} title="Tăng"><Plus size={12} /></IconBtn>
                </div>
                <div className="num" style={{ width: 90, textAlign: "right", fontSize: 13, color: C.coral, fontWeight: 700 }}>{fmtVND(l.price * (returnQtys[l.productId] || 0))}</div>
              </div>
            ))}
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, cursor: "pointer" }}>
            <input type="checkbox" checked={exchangeMode} onChange={(e) => setExchangeMode(e.target.checked)} />
            <span style={{ fontSize: 13.5 }}>Đổi sang sản phẩm khác (thay vì hoàn tiền)</span>
          </label>

          {exchangeMode && (
            <>
              <Field label="Chọn sản phẩm đổi lấy">
                <div style={{ display: "flex", gap: 8 }}>
                  <select style={inputStyle} value={pick} onChange={(e) => setPick(e.target.value)}>
                    <option value="">— Chọn sản phẩm —</option>
                    {products.filter((p) => p.quantity > 0).map((p) => <option key={p.id} value={p.id}>{p.name} · còn {p.quantity} · {fmtVND(p.price)}</option>)}
                  </select>
                  <Button variant="ghost" onClick={addExchangeLine} style={{ flexShrink: 0 }}><Plus size={15} /></Button>
                </div>
              </Field>
              {exchangeLines.length > 0 && (
                <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
                  {exchangeLines.map((l, i) => (
                    <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
                      <div style={{ flex: 1, fontSize: 13.5 }}>{l.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <IconBtn onClick={() => changeExchangeQty(l.productId, -1)} title="Giảm"><Minus size={12} /></IconBtn>
                        <span className="num" style={{ width: 24, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                        <IconBtn onClick={() => changeExchangeQty(l.productId, 1)} title="Tăng"><Plus size={12} /></IconBtn>
                      </div>
                      <div className="num" style={{ width: 90, textAlign: "right", fontSize: 13, fontWeight: 700, color: C.mint }}>{fmtVND(l.price * l.qty)}</div>
                      <IconBtn onClick={() => removeExchangeLine(l.productId)} title="Xoá" tone="coral"><X size={13} /></IconBtn>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 16, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span style={{ color: C.muted }}>Tiền hàng trả lại</span><span className="num" style={{ color: C.coral }}>−{fmtVND(returnAmount)}</span></div>
            {exchangeMode && <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span style={{ color: C.muted }}>Tiền hàng đổi mới</span><span className="num" style={{ color: C.mint }}>+{fmtVND(exchangeAmount)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 6, borderTop: `1px dashed ${C.borderStrong}` }}>
              <span>{netAdjustment >= 0 ? "Khách cần trả thêm" : "Hoàn lại cho khách"}</span>
              <span className="num" style={{ color: netAdjustment >= 0 ? C.text : C.mint }}>{fmtVND(Math.abs(netAdjustment))}</span>
            </div>
          </div>

          <Field label="Lý do (tuỳ chọn)"><input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: sản phẩm lỗi, khách đổi ý…" /></Field>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <Button variant="ghost" onClick={() => onClose(null)}>Huỷ</Button>
            <Button variant="danger" disabled={returnAmount === 0} onClick={submit}>
              <RotateCcw size={14} /> {exchangeMode && exchangeLines.length > 0 ? "Xác nhận đổi hàng" : "Xác nhận trả hàng"}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}

function CustomersPage({ customers, persist, orders, persistOrders, showToast }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [debtCustomer, setDebtCustomer] = useState(null);
  const spendMap = useMemo(() => { const map = {}; orders.filter((o) => o.status !== "Đã hủy").forEach((o) => { map[o.customerId] = (map[o.customerId] || 0) + o.total; }); return map; }, [orders]);
  const debtMap = useMemo(() => { const map = {}; orders.forEach((o) => { map[o.customerId] = (map[o.customerId] || 0) + getOrderDebt(o); }); return map; }, [orders]);
  const filtered = customers.filter((c) => (c.name + c.phone + c.address).toLowerCase().includes(search.toLowerCase()));
  const openAdd = () => setModal({ mode: "add", data: { name: "", phone: "", address: "", note: "" } });
  const openEdit = (c) => setModal({ mode: "edit", data: { ...c } });
  const save = async (data) => {
    if (!data.name.trim()) { showToast("Vui lòng nhập tên khách hàng", "coral"); return; }
    if (modal.mode === "add") { await persist([...customers, { ...data, id: uid() }]); showToast("Đã thêm khách hàng mới"); }
    else { await persist(customers.map((c) => (c.id === data.id ? data : c))); showToast("Đã cập nhật khách hàng"); }
    setModal(null);
  };
  const doDelete = async (id) => { await persist(customers.filter((c) => c.id !== id)); setConfirmDelete(null); showToast("Đã xoá khách hàng", "coral"); };

  return (
    <div>
      <PageHeader module="customers" eyebrow="QUAN HỆ KHÁCH HÀNG" title="Khách hàng" action={<Button variant="accent" onClick={openAdd}><Plus size={16} /> Thêm khách hàng</Button>} />
      {Object.values(debtMap).reduce((s, v) => s + v, 0) > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.coralSoft, borderLeft: `4px solid ${C.coral}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
          <AlertTriangle size={17} color={C.coral} />
          <div style={{ fontSize: 13.5 }}>
            Tổng công nợ khách hàng đang mở: <strong className="num" style={{ color: C.coral }}>{fmtVND(Object.values(debtMap).reduce((s, v) => s + v, 0))}</strong>
          </div>
        </div>
      )}
      <div style={{ position: "relative", maxWidth: 340, marginBottom: 16 }}>
        <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
        <input placeholder="Tìm theo tên, SĐT, địa chỉ…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? <EmptyState icon={<Users size={32} />} title="Không có khách hàng" hint="Thêm khách hàng đầu tiên của bạn." /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr style={{ background: C.paperAlt }}>
                {["Tên khách hàng", "Số điện thoại", "Địa chỉ", "Tổng chi tiêu", "Công nợ", ""].map((h, i) => (
                  <th key={i} style={{ padding: "11px 14px", textAlign: i === 3 || i === 4 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map((c) => {
                  const debt = debtMap[c.id] || 0;
                  return (
                  <tr key={c.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: "12px 14px", fontWeight: 500 }}>{c.name}</td>
                    <td className="num" style={{ padding: "12px 14px", fontSize: 13 }}>{c.phone || "—"}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{c.address || "—"}</td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700, color: C.mint }}>{fmtVND(spendMap[c.id] || 0)}</td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right" }}>
                      {debt > 0 ? (
                        <button onClick={() => setDebtCustomer(c)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 700, color: C.coral, fontFamily: "IBM Plex Mono, monospace" }}>{fmtVND(debt)}</button>
                      ) : <span style={{ color: C.muted }}>—</span>}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <IconBtn onClick={() => openEdit(c)} title="Sửa"><Pencil size={14} /></IconBtn>
                        <IconBtn onClick={() => setConfirmDelete(c)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {debtCustomer && (
        <DebtModal customer={debtCustomer} allOrders={orders} persistOrders={persistOrders} onClose={() => setDebtCustomer(null)} showToast={showToast} />
      )}
      {modal && (
        <Modal title={modal.mode === "add" ? "Thêm khách hàng" : "Sửa khách hàng"} onClose={() => setModal(null)} accent={C.coral}>
          <CustomerForm data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá khách hàng?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>Xoá <strong>{confirmDelete.name}</strong>? Các đơn hàng liên quan sẽ vẫn được giữ lại.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function DebtModal({ customer, allOrders, persistOrders, onClose, showToast }) {
  const [payingId, setPayingId] = useState(null);
  const [amountInput, setAmountInput] = useState("");
  const custOrders = allOrders.filter((o) => o.customerId === customer.id);
  const unpaid = custOrders.filter((o) => getOrderDebt(o) > 0).sort((a, b) => new Date(a.date) - new Date(b.date));
  const totalDebt = unpaid.reduce((s, o) => s + getOrderDebt(o), 0);

  const pay = async (order, amount) => {
    if (!amount || amount <= 0) return;
    const payment = { id: uid(), date: todayISO(), amount, note: "Thanh toán công nợ" };
    const nextOrders = allOrders.map((o) => (o.id === order.id ? { ...o, payments: [...(o.payments || []), payment] } : o));
    await persistOrders(nextOrders);
    showToast(`Đã ghi nhận thanh toán ${fmtVND(amount)}`);
    setPayingId(null); setAmountInput("");
  };

  return (
    <Modal title={`Công nợ — ${customer.name}`} onClose={onClose} width={460} accent={C.coral}>
      <div style={{ background: C.coralSoft, borderRadius: 10, padding: "12px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 13.5 }}>Tổng còn nợ</span>
        <span className="num" style={{ fontSize: 19, fontWeight: 700, color: C.coral }}>{fmtVND(totalDebt)}</span>
      </div>
      {unpaid.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "10px 0" }}>Khách hàng không còn nợ nào.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {unpaid.map((o) => {
            const debt = getOrderDebt(o);
            return (
              <div key={o.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span className="num" style={{ fontWeight: 700, color: C.gold, fontSize: 13 }}>{o.code}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{fmtDate(o.date)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: payingId === o.id ? 8 : 0 }}>
                  <span style={{ color: C.muted }}>Còn nợ</span>
                  <span className="num" style={{ fontWeight: 700, color: C.coral }}>{fmtVND(debt)}</span>
                </div>
                {payingId === o.id ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <input type="number" autoFocus style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(debt)}`} value={amountInput} onChange={(e) => setAmountInput(e.target.value)} />
                    <Button variant="accent" onClick={() => pay(o, Math.min(Number(amountInput) || 0, debt))}>Lưu</Button>
                    <Button variant="ghost" onClick={() => { setPayingId(null); setAmountInput(""); }}>Huỷ</Button>
                  </div>
                ) : (
                  <Button variant="ghost" onClick={() => { setPayingId(o.id); setAmountInput(""); }} style={{ width: "100%", justifyContent: "center", marginTop: 6, padding: "6px 12px", fontSize: 12.5 }}>
                    Ghi nhận thanh toán
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

function CustomerForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Tên khách hàng"><input style={inputStyle} value={f.name} onChange={set("name")} autoFocus /></Field>
      <Field label="Số điện thoại"><input style={inputStyle} value={f.phone} onChange={set("phone")} /></Field>
      <Field label="Địa chỉ"><input style={inputStyle} value={f.address} onChange={set("address")} /></Field>
      <Field label="Ghi chú"><input style={inputStyle} value={f.note} onChange={set("note")} /></Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}

/* ===========================================================
   CỬA HÀNG ONLINE (customer-facing storefront + checkout)
   Runs inside this same app — a self-service ordering screen
   staff can hand to a customer (in-store tablet) or a link the
   owner shares. Orders placed here flow into the same Đơn hàng
   list, tagged with channel "Website online".
=========================================================== */
/* ===========================================================
   NHẬP HÀNG — Nhà cung cấp + Đơn nhập hàng + công nợ phải trả
=========================================================== */
function PurchasingPage({ suppliers, persistSuppliers, purchaseOrders, persistPurchaseOrders, products, persistProducts, showToast }) {
  const [view, setView] = useState("orders"); // orders | suppliers
  const [supplierModal, setSupplierModal] = useState(null);
  const [confirmDeleteSupplier, setConfirmDeleteSupplier] = useState(null);
  const [showNewPO, setShowNewPO] = useState(false);
  const [viewPO, setViewPO] = useState(null);
  const [confirmDeletePO, setConfirmDeletePO] = useState(null);
  const [debtSupplier, setDebtSupplier] = useState(null);
  const [payingPO, setPayingPO] = useState(false);
  const [payAmount, setPayAmount] = useState("");

  const supMap = Object.fromEntries(suppliers.map((s) => [s.id, s.name]));
  const totalPayable = purchaseOrders.reduce((s, po) => s + getPODebt(po), 0);

  const openAddSupplier = () => setSupplierModal({ mode: "add", data: { name: "", phone: "", address: "", note: "" } });
  const openEditSupplier = (s) => setSupplierModal({ mode: "edit", data: { ...s } });
  const saveSupplier = async (data) => {
    if (!data.name.trim()) { showToast("Vui lòng nhập tên nhà cung cấp", "coral"); return; }
    if (supplierModal.mode === "add") { await persistSuppliers([...suppliers, { ...data, id: uid() }]); showToast("Đã thêm nhà cung cấp"); }
    else { await persistSuppliers(suppliers.map((s) => (s.id === data.id ? data : s))); showToast("Đã cập nhật nhà cung cấp"); }
    setSupplierModal(null);
  };
  const doDeleteSupplier = async (id) => { await persistSuppliers(suppliers.filter((s) => s.id !== id)); setConfirmDeleteSupplier(null); showToast("Đã xoá nhà cung cấp", "coral"); };

  const createPO = async (draft) => {
    const total = draft.items.reduce((s, i) => s + i.cost * i.qty, 0);
    const paidAmount = Math.max(0, Math.min(Number(draft.paidAmount) || 0, total));
    const payments = paidAmount > 0 ? [{ id: uid(), date: todayISO(), amount: paidAmount, note: paidAmount >= total ? "Thanh toán đủ khi nhập" : "Trả trước một phần" }] : [];
    const newPO = { id: uid(), code: "PN" + Math.floor(100000 + Math.random() * 900000), supplierId: draft.supplierId, date: todayISO(), items: draft.items, total, status: "Đã nhận hàng", note: draft.note || "", payments };
    // nhập hàng -> tăng tồn kho, và cập nhật giá vốn mới nhất nếu có thay đổi
    const nextProducts = products.map((p) => {
      const it = draft.items.find((i) => i.productId === p.id);
      return it ? { ...p, quantity: p.quantity + it.qty, cost: it.cost } : p;
    });
    await persistProducts(nextProducts);
    await persistPurchaseOrders([newPO, ...purchaseOrders]);
    showToast(paidAmount < total ? `Đã nhập hàng ${newPO.code} — còn nợ NCC ${fmtVND(total - paidAmount)}` : "Đã nhập hàng " + newPO.code);
    setShowNewPO(false);
  };

  const doDeletePO = async (po) => { await persistPurchaseOrders(purchaseOrders.filter((p) => p.id !== po.id)); setConfirmDeletePO(null); showToast("Đã xoá đơn nhập hàng", "coral"); };

  const recordPOPayment = async (po, amount) => {
    if (!amount || amount <= 0) return;
    const payment = { id: uid(), date: todayISO(), amount, note: "Thanh toán cho NCC" };
    const next = purchaseOrders.map((p) => (p.id === po.id ? { ...p, payments: [...(p.payments || []), payment] } : p));
    await persistPurchaseOrders(next);
    setViewPO(next.find((p) => p.id === po.id));
    showToast(`Đã ghi nhận thanh toán ${fmtVND(amount)}`);
    setPayingPO(false); setPayAmount("");
  };

  return (
    <div>
      <PageHeader
        module="purchasing" eyebrow="KHO HÀNG" title="Nhập hàng"
        action={<Button variant="accent" onClick={() => (view === "orders" ? setShowNewPO(true) : openAddSupplier())}><Plus size={16} /> {view === "orders" ? "Tạo đơn nhập hàng" : "Thêm nhà cung cấp"}</Button>}
      />

      {totalPayable > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.rustSoft, borderLeft: `4px solid ${C.rust}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
          <AlertTriangle size={17} color={C.rust} />
          <div style={{ fontSize: 13.5 }}>Tổng công nợ phải trả nhà cung cấp: <strong className="num" style={{ color: C.rust }}>{fmtVND(totalPayable)}</strong></div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setView("orders")} style={{ border: `1px solid ${view === "orders" ? C.ink : C.border}`, background: view === "orders" ? C.ink : C.paper, color: view === "orders" ? "#fff" : C.inkSoft, borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Đơn nhập hàng</button>
        <button onClick={() => setView("suppliers")} style={{ border: `1px solid ${view === "suppliers" ? C.ink : C.border}`, background: view === "suppliers" ? C.ink : C.paper, color: view === "suppliers" ? "#fff" : C.inkSoft, borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Nhà cung cấp</button>
      </div>

      {view === "orders" ? (
        <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
          {purchaseOrders.length === 0 ? (
            <EmptyState icon={<Truck size={32} />} title="Chưa có đơn nhập hàng" hint="Tạo đơn nhập hàng đầu tiên để nhập kho." />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead><tr style={{ background: C.paperAlt }}>
                  {["Mã phiếu", "Nhà cung cấp", "Ngày", "Tổng tiền", "Thanh toán", ""].map((h, i) => (
                    <th key={i} style={{ padding: "11px 14px", textAlign: i === 3 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {[...purchaseOrders].sort((a, b) => new Date(b.date) - new Date(a.date)).map((po) => {
                    const info = getPOPaymentInfo(po);
                    return (
                      <tr key={po.id} style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer" }} onClick={() => { setViewPO(po); setPayingPO(false); setPayAmount(""); }}>
                        <td className="num" style={{ padding: "12px 14px", fontWeight: 700, color: C.rust }}>{po.code}</td>
                        <td style={{ padding: "12px 14px" }}>{supMap[po.supplierId] || "—"}</td>
                        <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{fmtDate(po.date)}</td>
                        <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700 }}>{fmtVND(po.total)}</td>
                        <td style={{ padding: "12px 14px" }}><Badge tone={info.tone}>{info.label}</Badge></td>
                        <td style={{ padding: "12px 14px" }} onClick={(e) => e.stopPropagation()}>
                          <IconBtn onClick={() => setConfirmDeletePO(po)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
          {suppliers.length === 0 ? (
            <EmptyState icon={<Truck size={32} />} title="Chưa có nhà cung cấp" hint="Thêm nhà cung cấp đầu tiên của bạn." />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead><tr style={{ background: C.paperAlt }}>
                  {["Nhà cung cấp", "Điện thoại", "Địa chỉ", "Công nợ", ""].map((h, i) => (
                    <th key={i} style={{ padding: "11px 14px", textAlign: i === 3 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {suppliers.map((s) => {
                    const debt = getSupplierDebt(s.id, purchaseOrders);
                    return (
                      <tr key={s.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                        <td style={{ padding: "12px 14px", fontWeight: 500 }}>{s.name}</td>
                        <td className="num" style={{ padding: "12px 14px", fontSize: 13 }}>{s.phone || "—"}</td>
                        <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{s.address || "—"}</td>
                        <td className="num" style={{ padding: "12px 14px", textAlign: "right" }}>
                          {debt > 0 ? <button onClick={() => setDebtSupplier(s)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 700, color: C.rust, fontFamily: "IBM Plex Mono, monospace" }}>{fmtVND(debt)}</button> : <span style={{ color: C.muted }}>—</span>}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                            <IconBtn onClick={() => openEditSupplier(s)} title="Sửa"><Pencil size={14} /></IconBtn>
                            <IconBtn onClick={() => setConfirmDeleteSupplier(s)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showNewPO && (
        <Modal title="Tạo đơn nhập hàng" onClose={() => setShowNewPO(false)} width={620} accent={C.rust}>
          <PurchaseOrderForm products={products} suppliers={suppliers} onCancel={() => setShowNewPO(false)} onCreate={createPO} />
        </Modal>
      )}

      {viewPO && (
        <Modal title={`Đơn nhập hàng ${viewPO.code}`} onClose={() => setViewPO(null)} width={480} accent={C.rust}>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 4 }}>Nhà cung cấp</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{supMap[viewPO.supplierId] || "—"}</div>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Sản phẩm nhập</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 14 }}>
            {viewPO.items.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 13.5 }}>
                <span>{it.name} <span className="num" style={{ color: C.muted }}>× {it.qty}</span></span>
                <span className="num" style={{ fontWeight: 700 }}>{fmtVND(it.cost * it.qty)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, borderTop: `1px solid ${C.border}`, fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.rust }}>{fmtVND(viewPO.total)}</span>
            </div>
          </div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 10, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span style={{ color: C.muted }}>Đã trả NCC</span><span className="num" style={{ fontWeight: 700, color: C.mint }}>{fmtVND(getPOPaid(viewPO))}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: C.muted }}>Còn nợ</span><span className="num" style={{ fontWeight: 700, color: getPODebt(viewPO) > 0 ? C.rust : C.text }}>{fmtVND(getPODebt(viewPO))}</span></div>
          </div>
          {getPODebt(viewPO) > 0 && (
            payingPO ? (
              <div style={{ display: "flex", gap: 6 }}>
                <input type="number" autoFocus style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(getPODebt(viewPO))}`} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                <Button variant="accent" onClick={() => recordPOPayment(viewPO, Math.min(Number(payAmount) || 0, getPODebt(viewPO)))}>Lưu</Button>
                <Button variant="ghost" onClick={() => { setPayingPO(false); setPayAmount(""); }}>Huỷ</Button>
              </div>
            ) : (
              <Button variant="ghost" onClick={() => setPayingPO(true)} style={{ width: "100%", justifyContent: "center" }}><ClipboardCheck size={14} /> Ghi nhận thanh toán cho NCC</Button>
            )
          )}
        </Modal>
      )}

      {debtSupplier && (
        <SupplierDebtModal supplier={debtSupplier} allPOs={purchaseOrders} persistPurchaseOrders={persistPurchaseOrders} onClose={() => setDebtSupplier(null)} showToast={showToast} />
      )}

      {supplierModal && (
        <Modal title={supplierModal.mode === "add" ? "Thêm nhà cung cấp" : "Sửa nhà cung cấp"} onClose={() => setSupplierModal(null)} accent={C.rust}>
          <SupplierForm data={supplierModal.data} onCancel={() => setSupplierModal(null)} onSave={saveSupplier} />
        </Modal>
      )}
      {confirmDeleteSupplier && (
        <Modal title="Xoá nhà cung cấp?" onClose={() => setConfirmDeleteSupplier(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>Xoá <strong>{confirmDeleteSupplier.name}</strong>? Các đơn nhập hàng liên quan vẫn được giữ lại.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDeleteSupplier(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDeleteSupplier(confirmDeleteSupplier.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
      {confirmDeletePO && (
        <Modal title="Xoá đơn nhập hàng?" onClose={() => setConfirmDeletePO(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>Xoá phiếu <strong>{confirmDeletePO.code}</strong>? Lưu ý: tồn kho đã nhập sẽ không tự động trừ lại.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDeletePO(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDeletePO(confirmDeletePO)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SupplierForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Tên nhà cung cấp"><input style={inputStyle} value={f.name} onChange={set("name")} autoFocus /></Field>
      <Field label="Số điện thoại"><input style={inputStyle} value={f.phone} onChange={set("phone")} /></Field>
      <Field label="Địa chỉ"><input style={inputStyle} value={f.address} onChange={set("address")} /></Field>
      <Field label="Ghi chú"><input style={inputStyle} value={f.note} onChange={set("note")} /></Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}

function PurchaseOrderForm({ products, suppliers, onCancel, onCreate }) {
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || "");
  const [lines, setLines] = useState([]);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");
  const [payMode, setPayMode] = useState("full");
  const [partialAmount, setPartialAmount] = useState("");

  const addLine = () => {
    if (!pick) return;
    const p = products.find((x) => x.id === pick);
    if (!p) return;
    if (lines.find((l) => l.productId === p.id)) setLines(lines.map((l) => l.productId === p.id ? { ...l, qty: l.qty + 1 } : l));
    else setLines([...lines, { productId: p.id, name: p.name, cost: p.cost, qty: 1 }]);
    setPick("");
  };
  const changeQty = (id, delta) => setLines(lines.map((l) => l.productId !== id ? l : { ...l, qty: Math.max(1, l.qty + delta) }));
  const changeCost = (id, cost) => setLines(lines.map((l) => l.productId !== id ? l : { ...l, cost: Number(cost) || 0 }));
  const removeLine = (id) => setLines(lines.filter((l) => l.productId !== id));
  const total = lines.reduce((s, l) => s + l.cost * l.qty, 0);

  return (
    <div>
      <Field label="Nhà cung cấp">
        <select style={inputStyle} value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
          <option value="">— Chọn nhà cung cấp —</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="Thêm sản phẩm nhập">
        <div style={{ display: "flex", gap: 8 }}>
          <select style={inputStyle} value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">— Chọn sản phẩm —</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name} · giá vốn hiện tại {fmtVND(p.cost)}</option>)}
          </select>
          <Button variant="ghost" onClick={addLine} style={{ flexShrink: 0 }}><Plus size={15} /></Button>
        </div>
      </Field>
      {lines.length > 0 && (
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
          {lines.map((l, i) => (
            <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
              <div style={{ flex: 1, fontSize: 13.5 }}>{l.name}</div>
              <input type="number" value={l.cost} onChange={(e) => changeCost(l.productId, e.target.value)} style={{ ...inputStyle, width: 90, padding: "5px 8px", fontSize: 12.5 }} />
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <IconBtn onClick={() => changeQty(l.productId, -1)} title="Giảm"><Minus size={12} /></IconBtn>
                <span className="num" style={{ width: 26, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                <IconBtn onClick={() => changeQty(l.productId, 1)} title="Tăng"><Plus size={12} /></IconBtn>
              </div>
              <div className="num" style={{ width: 90, textAlign: "right", fontWeight: 700, fontSize: 13 }}>{fmtVND(l.cost * l.qty)}</div>
              <IconBtn onClick={() => removeLine(l.productId)} title="Xoá" tone="coral"><X size={13} /></IconBtn>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, fontWeight: 700 }}>
            <span>Tổng tiền nhập</span><span className="num" style={{ color: C.rust, fontSize: 16 }}>{fmtVND(total)}</span>
          </div>
        </div>
      )}
      <Field label="Thanh toán cho nhà cung cấp">
        <div style={{ display: "flex", gap: 8 }}>
          {[{ id: "full", label: "Trả đủ" }, { id: "partial", label: "Trả một phần" }, { id: "debt", label: "Ghi nợ NCC" }].map((opt) => (
            <button key={opt.id} type="button" onClick={() => setPayMode(opt.id)} style={{ flex: 1, border: `1px solid ${payMode === opt.id ? C.ink : C.border}`, background: payMode === opt.id ? C.ink : C.paper, color: payMode === opt.id ? "#fff" : C.inkSoft, borderRadius: 8, padding: "8px 6px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>{opt.label}</button>
          ))}
        </div>
        {payMode === "partial" && <input type="number" style={{ ...inputStyle, marginTop: 8 }} value={partialAmount} onChange={(e) => setPartialAmount(e.target.value)} placeholder={`Số tiền trả trước (tối đa ${fmtVND(total)})`} />}
      </Field>
      <Field label="Ghi chú (tuỳ chọn)"><input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button
          variant="accent" disabled={lines.length === 0 || !supplierId}
          onClick={() => {
            const paidAmount = payMode === "full" ? total : payMode === "partial" ? Number(partialAmount) || 0 : 0;
            onCreate({ supplierId, items: lines.map(({ productId, name, cost, qty }) => ({ productId, name, cost, qty })), note, paidAmount });
          }}
        >
          <Save size={14} /> Tạo đơn nhập hàng
        </Button>
      </div>
    </div>
  );
}

function SupplierDebtModal({ supplier, allPOs, persistPurchaseOrders, onClose, showToast }) {
  const [payingId, setPayingId] = useState(null);
  const [amountInput, setAmountInput] = useState("");
  const unpaid = allPOs.filter((po) => po.supplierId === supplier.id && getPODebt(po) > 0).sort((a, b) => new Date(a.date) - new Date(b.date));
  const totalDebt = unpaid.reduce((s, po) => s + getPODebt(po), 0);

  const pay = async (po, amount) => {
    if (!amount || amount <= 0) return;
    const payment = { id: uid(), date: todayISO(), amount, note: "Thanh toán cho NCC" };
    const next = allPOs.map((p) => (p.id === po.id ? { ...p, payments: [...(p.payments || []), payment] } : p));
    await persistPurchaseOrders(next);
    showToast(`Đã ghi nhận thanh toán ${fmtVND(amount)}`);
    setPayingId(null); setAmountInput("");
  };

  return (
    <Modal title={`Công nợ — ${supplier.name}`} onClose={onClose} width={460} accent={C.rust}>
      <div style={{ background: C.rustSoft, borderRadius: 10, padding: "12px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 13.5 }}>Tổng còn nợ NCC</span>
        <span className="num" style={{ fontSize: 19, fontWeight: 700, color: C.rust }}>{fmtVND(totalDebt)}</span>
      </div>
      {unpaid.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "10px 0" }}>Không còn khoản nợ nào với nhà cung cấp này.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {unpaid.map((po) => {
            const debt = getPODebt(po);
            return (
              <div key={po.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span className="num" style={{ fontWeight: 700, color: C.rust, fontSize: 13 }}>{po.code}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{fmtDate(po.date)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: payingId === po.id ? 8 : 0 }}>
                  <span style={{ color: C.muted }}>Còn nợ</span>
                  <span className="num" style={{ fontWeight: 700, color: C.rust }}>{fmtVND(debt)}</span>
                </div>
                {payingId === po.id ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <input type="number" autoFocus style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(debt)}`} value={amountInput} onChange={(e) => setAmountInput(e.target.value)} />
                    <Button variant="accent" onClick={() => pay(po, Math.min(Number(amountInput) || 0, debt))}>Lưu</Button>
                    <Button variant="ghost" onClick={() => { setPayingId(null); setAmountInput(""); }}>Huỷ</Button>
                  </div>
                ) : (
                  <Button variant="ghost" onClick={() => { setPayingId(po.id); setAmountInput(""); }} style={{ width: "100%", justifyContent: "center", marginTop: 6, padding: "6px 12px", fontSize: 12.5 }}>Ghi nhận thanh toán</Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

/* ===========================================================
   KHUYẾN MÃI — mã giảm giá áp dụng khi tạo đơn (tại quầy & online)
=========================================================== */
function PromotionsPage({ promotions, persist, showToast }) {
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const openAdd = () => setModal({ mode: "add", data: { code: "", type: "percent", value: "", active: true, note: "" } });
  const openEdit = (p) => setModal({ mode: "edit", data: { ...p } });

  const save = async (data) => {
    const code = data.code.trim().toUpperCase();
    if (!code) { showToast("Vui lòng nhập mã giảm giá", "coral"); return; }
    const clean = { ...data, code, value: Number(data.value) || 0 };
    if (modal.mode === "add") {
      if (promotions.some((p) => p.code === code)) { showToast("Mã này đã tồn tại", "coral"); return; }
      await persist([...promotions, { ...clean, id: uid() }]);
      showToast("Đã thêm mã khuyến mãi");
    } else {
      await persist(promotions.map((p) => (p.id === clean.id ? clean : p)));
      showToast("Đã cập nhật mã khuyến mãi");
    }
    setModal(null);
  };
  const toggleActive = async (p) => { await persist(promotions.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x))); };
  const doDelete = async (id) => { await persist(promotions.filter((p) => p.id !== id)); setConfirmDelete(null); showToast("Đã xoá mã khuyến mãi", "coral"); };

  return (
    <div>
      <PageHeader module="promotions" eyebrow="ƯU ĐÃI" title="Khuyến mãi" action={<Button variant="accent" onClick={openAdd}><Plus size={16} /> Tạo mã giảm giá</Button>} />
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {promotions.length === 0 ? (
          <EmptyState icon={<Tag size={32} />} title="Chưa có mã khuyến mãi" hint="Tạo mã để áp dụng giảm giá khi lên đơn." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr style={{ background: C.paperAlt }}>
                {["Mã", "Loại", "Giá trị", "Trạng thái", "Ghi chú", ""].map((h, i) => (
                  <th key={i} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {promotions.map((p) => (
                  <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td className="num" style={{ padding: "12px 14px", fontWeight: 700, color: C.olive }}>{p.code}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13 }}>{p.type === "percent" ? "Giảm %" : "Giảm số tiền"}</td>
                    <td className="num" style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600 }}>{p.type === "percent" ? `${p.value}%` : fmtVND(p.value)}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <button onClick={() => toggleActive(p)} style={{ border: "none", cursor: "pointer", padding: 0 }}>
                        <Badge tone={p.active ? "mint" : "muted"}>{p.active ? "Đang bật" : "Đã tắt"}</Badge>
                      </button>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12.5, color: C.muted }}>{p.note || "—"}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <IconBtn onClick={() => openEdit(p)} title="Sửa"><Pencil size={14} /></IconBtn>
                        <IconBtn onClick={() => setConfirmDelete(p)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modal && (
        <Modal title={modal.mode === "add" ? "Tạo mã giảm giá" : "Sửa mã giảm giá"} onClose={() => setModal(null)} accent={C.olive}>
          <PromotionForm data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá mã giảm giá?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>Xoá mã <strong>{confirmDelete.code}</strong>?</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function PromotionForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Mã giảm giá"><input style={{ ...inputStyle, textTransform: "uppercase" }} value={f.code} onChange={set("code")} placeholder="VD: KHAITRUONG10" autoFocus /></Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Loại giảm giá">
          <select style={inputStyle} value={f.type} onChange={set("type")}>
            <option value="percent">Giảm theo %</option>
            <option value="fixed">Giảm số tiền cố định</option>
          </select>
        </Field>
        <Field label={f.type === "percent" ? "Phần trăm giảm (%)" : "Số tiền giảm (₫)"}>
          <input type="number" style={inputStyle} value={f.value} onChange={set("value")} />
        </Field>
      </div>
      <Field label="Ghi chú"><input style={inputStyle} value={f.note} onChange={set("note")} placeholder="Điều kiện áp dụng, mùa khuyến mãi…" /></Field>
      <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, cursor: "pointer" }}>
        <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />
        <span style={{ fontSize: 13.5 }}>Kích hoạt mã này ngay</span>
      </label>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}

// tính số tiền được giảm từ một mã khuyến mãi hợp lệ, dựa trên tổng đơn
function computeDiscount(promo, subtotal) {
  if (!promo) return 0;
  const raw = promo.type === "percent" ? (subtotal * promo.value) / 100 : promo.value;
  return Math.max(0, Math.min(raw, subtotal));
}

function StorefrontPage({ products, customers, orders, promotions, persistProducts, persistCustomers, persistOrders, showToast }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [cart, setCart] = useState([]); // {productId, name, price, qty, maxQty}
  const [step, setStep] = useState("browse"); // browse | checkout | done
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");

  const categories = useMemo(() => ["Tất cả", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))], [products]);
  const filtered = products
    .filter((p) => p.quantity > 0)
    .filter((p) => categoryFilter === "Tất cả" || p.category === categoryFilter)
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const inCartQty = (productId) => cart.find((l) => l.productId === productId)?.qty || 0;

  const addToCart = (p) => {
    const already = cart.find((l) => l.productId === p.id);
    if (already) {
      if (already.qty >= p.quantity) { showToast(`Chỉ còn ${p.quantity} ${p.unit} trong kho`, "coral"); return; }
      setCart(cart.map((l) => l.productId === p.id ? { ...l, qty: l.qty + 1 } : l));
    } else {
      setCart([...cart, { productId: p.id, name: p.name, price: p.price, qty: 1, maxQty: p.quantity, unit: p.unit }]);
    }
  };
  const changeQty = (id, delta) => setCart(cart.map((l) => l.productId !== id ? l : { ...l, qty: Math.max(1, Math.min(l.qty + delta, l.maxQty)) }));
  const removeLine = (id) => setCart(cart.filter((l) => l.productId !== id));
  const cartSubtotal = cart.reduce((s, l) => s + l.price * l.qty, 0);
  const cartDiscount = computeDiscount(appliedPromo, cartSubtotal);
  const cartTotal = cartSubtotal - cartDiscount;
  const cartCount = cart.reduce((s, l) => s + l.qty, 0);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const found = promotions.find((p) => p.code === code && p.active);
    if (!found) { setPromoError("Mã không hợp lệ hoặc đã hết hiệu lực"); setAppliedPromo(null); return; }
    setAppliedPromo(found); setPromoError("");
  };

  const submitOrder = async () => {
    if (!form.name.trim()) { showToast("Vui lòng nhập tên khách hàng", "coral"); return; }
    if (cart.length === 0) return;
    setSubmitting(true);

    // tìm khách hàng theo SĐT, nếu chưa có thì tạo mới
    let customerId = null;
    let nextCustomers = customers;
    const existing = form.phone ? customers.find((c) => c.phone === form.phone.trim()) : null;
    if (existing) {
      customerId = existing.id;
    } else {
      const newCust = { id: uid(), name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), note: "Khách đặt qua website" };
      nextCustomers = [...customers, newCust];
      customerId = newCust.id;
      await persistCustomers(nextCustomers);
    }

    const newOrder = {
      id: uid(),
      code: "DH" + Math.floor(100000 + Math.random() * 900000),
      customerId,
      date: todayISO(),
      items: cart.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })),
      subtotal: cartSubtotal,
      promoCode: appliedPromo?.code || "",
      discount: cartDiscount,
      total: cartTotal,
      status: "Đang xử lý",
      note: form.note || "",
      channel: "Website online",
      address: form.address.trim(),
    };
    const nextProducts = products.map((p) => {
      const it = cart.find((l) => l.productId === p.id);
      return it ? { ...p, quantity: Math.max(0, p.quantity - it.qty) } : p;
    });
    await persistProducts(nextProducts);
    await persistOrders([newOrder, ...orders]);
    setPlacedOrder(newOrder);
    setStep("done");
    setSubmitting(false);
  };

  const startOver = () => {
    setCart([]); setForm({ name: "", phone: "", address: "", note: "" }); setPlacedOrder(null); setStep("browse");
  };

  if (step === "done" && placedOrder) {
    return (
      <div>
        <PageHeader module="storefront" eyebrow="CỬA HÀNG ONLINE" title="Đặt hàng thành công" />
        <div style={{ ...panelStyle, maxWidth: 460, margin: "20px auto", textAlign: "center", padding: "36px 28px" }}>
          <img src={LOGO_DATA_URI} alt="VPP Minh Kim" style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 14px", display: "block" }} />
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: C.mintSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <ClipboardCheck size={20} color={C.mint} />
          </div>
          <div style={{ fontFamily: "Poppins, sans-serif", fontSize: 19, fontWeight: 700, color: C.ink, marginBottom: 6 }}>Cảm ơn bạn đã đặt hàng!</div>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 18 }}>Mã đơn hàng của bạn</div>
          <div className="num" style={{ fontSize: 24, fontWeight: 700, color: C.gold, marginBottom: 22 }}>{placedOrder.code}</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", textAlign: "left", marginBottom: 22 }}>
            {placedOrder.items.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 13.5 }}>
                <span>{it.name} <span className="num" style={{ color: C.muted }}>× {it.qty}</span></span>
                <span className="num" style={{ fontWeight: 600 }}>{fmtVND(it.price * it.qty)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint }}>{fmtVND(placedOrder.total)}</span>
            </div>
          </div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 22 }}>Cửa hàng sẽ liên hệ xác nhận và giao hàng sớm nhất.</div>
          <Button variant="accent" onClick={startOver}><ShoppingBasket size={15} /> Đặt đơn khác</Button>
        </div>
      </div>
    );
  }

  if (step === "checkout") {
    return (
      <div>
        <PageHeader module="storefront" eyebrow="CỬA HÀNG ONLINE" title="Thông tin giao hàng" />
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, alignItems: "flex-start" }}>
          <div style={panelStyle}>
            <button onClick={() => setStep("browse")} style={{ background: "none", border: "none", cursor: "pointer", color: C.inkSoft, display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, marginBottom: 16, padding: 0 }}>
              <ArrowLeft size={15} /> Quay lại giỏ hàng
            </button>
            <Field label="Họ và tên"><input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nguyễn Văn A" /></Field>
            <Field label="Số điện thoại"><input style={inputStyle} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09xxxxxxxx" /></Field>
            <Field label="Địa chỉ giao hàng"><input style={inputStyle} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Số nhà, đường, phường/xã, tỉnh/thành" /></Field>
            <Field label="Ghi chú (tuỳ chọn)"><input style={inputStyle} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Giao giờ hành chính…" /></Field>
            <Button variant="accent" onClick={submitOrder} disabled={submitting} style={{ width: "100%", justifyContent: "center", marginTop: 6 }}>
              {submitting ? <Loader2 size={15} className="spin" /> : <ClipboardCheck size={15} />} Xác nhận đặt hàng
            </Button>
          </div>
          <CartSummaryPanel cart={cart} subtotal={cartSubtotal} discount={cartDiscount} appliedPromo={appliedPromo} total={cartTotal} readOnly />
        </div>
      </div>
    );
  }

  // step === "browse"
  return (
    <div>
      <PageHeader
        module="storefront" eyebrow="CỬA HÀNG ONLINE" title="Chọn sản phẩm"
        action={<Badge tone="muted">Chế độ tự đặt hàng — dành cho khách xem tại quầy hoặc qua link chia sẻ</Badge>}
      />
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
            <div style={{ position: "relative", width: 260 }}>
              <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
              <input placeholder="Tìm sản phẩm…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
            </div>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ ...inputStyle, width: 180 }}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={<Store size={32} />} title="Không có sản phẩm" hint="Thử tìm với từ khoá hoặc danh mục khác." />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 12 }}>
              {filtered.map((p) => {
                const qtyInCart = inCartQty(p.id);
                return (
                  <div key={p.id} style={{ background: C.paper, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ width: "100%", aspectRatio: "1.5", background: C.caramelSoft, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                      {p.image ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Package size={26} color={C.caramel} />}
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.35, minHeight: 36 }}>{p.name}</div>
                    <Badge tone="mint">{p.category || "Khác"}</Badge>
                    <div className="num" style={{ fontSize: 16, fontWeight: 700, color: C.ink }}>{fmtVND(p.price)}</div>
                    <div style={{ fontSize: 11.5, color: C.muted }}>Còn {p.quantity} {p.unit}</div>
                    <Button
                      variant={qtyInCart > 0 ? "ghost" : "accent"}
                      onClick={() => addToCart(p)}
                      style={{ width: "100%", justifyContent: "center", marginTop: 2 }}
                      disabled={qtyInCart >= p.quantity}
                    >
                      <Plus size={14} /> {qtyInCart > 0 ? `Đã thêm (${qtyInCart})` : "Thêm vào giỏ"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <CartSummaryPanel
          cart={cart} subtotal={cartSubtotal} discount={cartDiscount} appliedPromo={appliedPromo} total={cartTotal}
          onChangeQty={changeQty} onRemove={removeLine} onCheckout={() => setStep("checkout")}
          promoInput={promoInput} setPromoInput={setPromoInput} promoError={promoError}
          onApplyPromo={applyPromo} onRemovePromo={() => { setAppliedPromo(null); setPromoInput(""); }}
        />
      </div>
    </div>
  );
}

function CartSummaryPanel({ cart, subtotal, discount, appliedPromo, total, onChangeQty, onRemove, onCheckout, promoInput, setPromoInput, promoError, onApplyPromo, onRemovePromo, readOnly }) {
  return (
    <div style={{ ...panelStyle, position: "sticky", top: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <ShoppingBasket size={17} color={C.caramel} />
        <div style={panelTitleStyle}>Giỏ hàng {cart.length > 0 && <span className="num" style={{ color: C.muted, fontWeight: 500, fontSize: 13 }}>({cart.reduce((s, l) => s + l.qty, 0)})</span>}</div>
      </div>
      {cart.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "16px 0" }}>Giỏ hàng đang trống. Chọn sản phẩm để bắt đầu.</div>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14, maxHeight: 340, overflowY: "auto" }}>
            {cart.map((l) => (
              <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.name}</div>
                  <div className="num" style={{ fontSize: 12, color: C.muted }}>{fmtVND(l.price)} × {l.qty}</div>
                </div>
                {!readOnly && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <IconBtn onClick={() => onChangeQty(l.productId, -1)} title="Giảm"><Minus size={11} /></IconBtn>
                    <span className="num" style={{ width: 20, textAlign: "center", fontSize: 12.5 }}>{l.qty}</span>
                    <IconBtn onClick={() => onChangeQty(l.productId, 1)} title="Tăng"><Plus size={11} /></IconBtn>
                    <IconBtn onClick={() => onRemove(l.productId)} title="Xoá" tone="coral"><X size={11} /></IconBtn>
                  </div>
                )}
              </div>
            ))}
          </div>

          {!readOnly && (
            <div style={{ marginBottom: 14 }}>
              {appliedPromo ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.oliveSoft, borderRadius: 8, padding: "8px 10px" }}>
                  <span style={{ fontSize: 12.5, color: C.olive, fontWeight: 700 }}>{appliedPromo.code} đã áp dụng</span>
                  <button onClick={onRemovePromo} style={{ background: "none", border: "none", cursor: "pointer", color: C.coral, fontSize: 12 }}>Bỏ mã</button>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 6 }}>
                  <input style={{ ...inputStyle, textTransform: "uppercase", fontSize: 12.5, padding: "7px 9px" }} value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Mã giảm giá" />
                  <Button variant="ghost" onClick={onApplyPromo} style={{ padding: "7px 12px", fontSize: 12.5, flexShrink: 0 }}>Áp dụng</Button>
                </div>
              )}
              {promoError && <div style={{ color: C.coral, fontSize: 11.5, marginTop: 4 }}>{promoError}</div>}
            </div>
          )}

          <div style={{ paddingTop: 12, borderTop: `1px solid ${C.border}`, marginBottom: 14 }}>
            {discount > 0 && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3, color: C.muted }}><span>Tạm tính</span><span className="num">{fmtVND(subtotal)}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, color: C.olive }}><span>Giảm giá</span><span className="num">−{fmtVND(discount)}</span></div>
              </>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint, fontSize: 17 }}>{fmtVND(total)}</span>
            </div>
          </div>
          {!readOnly && onCheckout && (
            <Button variant="accent" onClick={onCheckout} style={{ width: "100%", justifyContent: "center" }}>
              <ClipboardCheck size={15} /> Tiến hành đặt hàng
            </Button>
          )}
        </>
      )}
    </div>
  );
}

/* ===========================================================
   REPORTS
=========================================================== */
const PIE_COLORS = [C.mint, C.gold, C.coral, C.plum, C.inkSoft, "#8CA88F"];


function ReportsPage({ orders, products, customers, bizInfo, persistBizInfo }) {
  const [showLedger, setShowLedger] = useState(false);
  const validOrders = orders.filter((o) => o.status !== "Đã hủy");
  const last30 = useMemo(() => {
    const arr = [];
    for (let i = 29; i >= 0; i -= 3) { const d = daysAgo(i); const rev = validOrders.filter((o) => isSameDay(o.date, d)).reduce((s, o) => s + o.total, 0); arr.push({ day: d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }), rev }); }
    return arr;
  }, [orders]);
  const byCategory = useMemo(() => {
    const catMap = Object.fromEntries(products.map((p) => [p.id, p.category || "Khác"]));
    const map = {};
    validOrders.forEach((o) => o.items.forEach((it) => { const cat = catMap[it.productId] || "Khác"; map[cat] = (map[cat] || 0) + it.price * it.qty; }));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [orders, products]);
  const topProducts = useMemo(() => {
    const map = {};
    validOrders.forEach((o) => o.items.forEach((it) => { if (!map[it.name]) map[it.name] = { qty: 0, revenue: 0 }; map[it.name].qty += it.qty; map[it.name].revenue += it.price * it.qty; }));
    return Object.entries(map).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }, [orders]);
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const totalOrders = validOrders.length;
  const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;
  const estProfit = useMemo(() => { const costMap = Object.fromEntries(products.map((p) => [p.id, p.cost])); return validOrders.reduce((s, o) => s + o.items.reduce((s2, it) => s2 + (it.price - (costMap[it.productId] || 0)) * it.qty, 0), 0); }, [orders, products]);

  return (
    <div>
      <PageHeader
        module="reports" eyebrow="PHÂN TÍCH" title="Báo cáo doanh thu"
        action={<Button variant="ghost" onClick={() => setShowLedger(true)}><ClipboardCheck size={15} /> Sổ doanh thu (Mẫu S1a-HKD)</Button>}
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 22 }}>
        <StatCard label="Tổng doanh thu" value={fmtVND(totalRevenue)} icon={<TrendingUp size={15} />} mod="products" />
        <StatCard label="Lợi nhuận ước tính" value={fmtVND(estProfit)} icon={<BarChart3 size={15} />} mod="reports" />
        <StatCard label="Tổng số đơn" value={totalOrders} icon={<ShoppingCart size={15} />} mod="orders" />
        <StatCard label="Giá trị đơn TB" value={fmtVND(avgOrder)} icon={<ShoppingBag size={15} />} mod="customers" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Doanh thu 30 ngày qua</div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last30} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={C.border} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: C.muted, fontFamily: "Inter" }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: C.muted, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000000 ? (v / 1000000).toFixed(1) + "tr" : v)} />
                <Tooltip formatter={(v) => fmtVND(v)} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                <Bar dataKey="rev" fill={C.plum} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Doanh thu theo danh mục</div>
          {byCategory.length === 0 ? <div style={{ color: C.muted, fontSize: 13.5, padding: "20px 0" }}>Chưa có dữ liệu.</div> : (
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2}>
                    {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmtVND(v)} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 4 }}>
                {byCategory.map((c, i) => (
                  <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }} />{c.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div style={panelStyle}>
        <div style={panelTitleStyle}>Top sản phẩm theo doanh thu</div>
        {topProducts.length === 0 ? <EmptyState icon={<BarChart3 size={32} />} title="Chưa có dữ liệu" hint="Doanh số sẽ hiển thị khi có đơn hàng." /> : (
          <table>
            <thead><tr>{["Sản phẩm", "Số lượng bán", "Doanh thu"].map((h, i) => (
              <th key={i} style={{ padding: "9px 4px", textAlign: i === 0 ? "left" : "right", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
            ))}</tr></thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={p.name} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ padding: "10px 4px", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 20, height: 20, borderRadius: 5, background: C.plumSoft, color: C.plum, fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                    {p.name}
                  </td>
                  <td className="num" style={{ padding: "10px 4px", textAlign: "right" }}>{p.qty}</td>
                  <td className="num" style={{ padding: "10px 4px", textAlign: "right", fontWeight: 700 }}>{fmtVND(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showLedger && (
        <LedgerS1aModal orders={orders} bizInfo={bizInfo} persistBizInfo={persistBizInfo} onClose={() => setShowLedger(false)} />
      )}
    </div>
  );
}

/* ===========================================================
   SỔ DOANH THU BÁN HÀNG HÓA, DỊCH VỤ — Mẫu số S1a-HKD
   Ban hành kèm theo Thông tư số 152/2025/TT-BTC ngày 31/12/2025
   của Bộ trưởng Bộ Tài chính (áp dụng cho hộ, cá nhân kinh doanh
   không thuộc diện chịu thuế GTGT, không phải nộp thuế TNCN).
=========================================================== */
function LedgerS1aModal({ orders, bizInfo, persistBizInfo, onClose }) {
  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1).padStart(2, "0"));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [editingInfo, setEditingInfo] = useState(false);
  const [info, setInfo] = useState(bizInfo);

  const rows = useMemo(() => {
    return orders
      .filter((o) => o.status !== "Đã hủy")
      .filter((o) => {
        const d = new Date(o.date);
        return String(d.getMonth() + 1).padStart(2, "0") === month && String(d.getFullYear()) === year;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((o) => ({ date: o.date, desc: `Bán hàng hóa, dịch vụ — Đơn ${o.code}`, amount: o.total }));
  }, [orders, month, year]);

  const total = rows.reduce((s, r) => s + r.amount, 0);

  const saveInfo = async () => { await persistBizInfo(info); setEditingInfo(false); };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(20,33,61,0.5)", zIndex: 150, display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "24px 16px" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: 760, maxWidth: "100%", borderRadius: 12, boxShadow: "0 24px 64px rgba(20,33,61,0.28)" }}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: "#fff", borderRadius: "12px 12px 0 0", flexWrap: "wrap", gap: 10 }}>
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15.5, color: C.ink }}>Sổ doanh thu bán hàng hóa, dịch vụ — S1a-HKD</div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="month" value={`${year}-${month}`} onChange={(e) => { const [y, m] = e.target.value.split("-"); setYear(y); setMonth(m); }} style={{ ...inputStyle, width: 150, padding: "7px 10px" }} />
            <Button variant="ghost" onClick={onClose}>Đóng</Button>
            <Button variant="accent" onClick={() => window.print()}><Printer size={14} /> In sổ</Button>
          </div>
        </div>

        <div className="no-print" style={{ padding: "14px 20px 0" }}>
          {editingInfo ? (
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, marginBottom: 4 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Field label="Tên hộ, cá nhân kinh doanh"><input style={inputStyle} value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></Field>
                <Field label="Mã số thuế"><input style={inputStyle} value={info.taxCode} onChange={(e) => setInfo({ ...info, taxCode: e.target.value })} /></Field>
                <Field label="Địa chỉ / địa điểm kinh doanh"><input style={inputStyle} value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} /></Field>
                <Field label="Người đại diện (để ký sổ)"><input style={inputStyle} value={info.representative} onChange={(e) => setInfo({ ...info, representative: e.target.value })} /></Field>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <Button variant="ghost" onClick={() => { setInfo(bizInfo); setEditingInfo(false); }}>Huỷ</Button>
                <Button variant="accent" onClick={saveInfo}>Lưu thông tin</Button>
              </div>
            </div>
          ) : (
            <button onClick={() => setEditingInfo(true)} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: C.inkSoft, fontSize: 12.5, display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
              <Pencil size={12} /> Sửa thông tin hộ kinh doanh (tên, MST, địa chỉ, người đại diện)
            </button>
          )}
        </div>

        <div className="print-area" style={{ padding: "20px 28px 30px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, fontSize: 12.5, flexWrap: "wrap", gap: 10 }}>
            <div style={{ lineHeight: 1.7 }}>
              <div style={{ fontWeight: 700 }}>HỘ, CÁ NHÂN KINH DOANH: {info.name || "………………………"}</div>
              <div>Địa chỉ: {info.address || "………………………"}</div>
              <div>Mã số thuế: {info.taxCode || "………………………"}</div>
            </div>
            <div style={{ textAlign: "right", lineHeight: 1.6 }}>
              <div style={{ fontWeight: 700 }}>Mẫu số S1a-HKD</div>
              <div style={{ fontSize: 11, color: C.muted, maxWidth: 220 }}>(Kèm theo Thông tư số 152/2025/TT-BTC ngày 31 tháng 12 năm 2025 của Bộ trưởng Bộ Tài chính)</div>
            </div>
          </div>

          <div style={{ textAlign: "center", marginBottom: 4 }}>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: 0.3, color: C.ink }}>SỔ DOANH THU BÁN HÀNG HÓA, DỊCH VỤ</div>
          </div>
          <div style={{ textAlign: "center", fontSize: 12.5, marginBottom: 18 }}>
            Địa điểm kinh doanh: {info.address || "………………………"}<br />
            Kỳ kê khai: Tháng {Number(month)}/{year}
          </div>

          <table>
            <thead>
              <tr style={{ borderBottom: `1.5px solid ${C.ink}` }}>
                <th style={{ padding: "6px 6px", fontSize: 12, fontWeight: 700, textAlign: "left", width: 110 }}>Ngày tháng</th>
                <th style={{ padding: "6px 6px", fontSize: 12, fontWeight: 700, textAlign: "left" }}>Diễn giải</th>
                <th className="num" style={{ padding: "6px 6px", fontSize: 12, fontWeight: 700, textAlign: "right", width: 140 }}>Số tiền</th>
              </tr>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: "3px 6px", fontSize: 11, color: C.muted, textAlign: "center" }}>A</td>
                <td style={{ padding: "3px 6px", fontSize: 11, color: C.muted, textAlign: "center" }}>B</td>
                <td style={{ padding: "3px 6px", fontSize: 11, color: C.muted, textAlign: "center" }}>1</td>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={3} style={{ padding: "18px 6px", textAlign: "center", color: C.muted, fontSize: 13 }}>Không có doanh thu phát sinh trong kỳ này.</td></tr>
              ) : rows.map((r, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "7px 6px", fontSize: 12.5 }}>{fmtDate(r.date)}</td>
                  <td style={{ padding: "7px 6px", fontSize: 12.5 }}>{r.desc}</td>
                  <td className="num" style={{ padding: "7px 6px", fontSize: 12.5, textAlign: "right" }}>{fmtVND(r.amount)}</td>
                </tr>
              ))}
              <tr style={{ borderTop: `1.5px solid ${C.ink}` }}>
                <td></td>
                <td style={{ padding: "8px 6px", fontWeight: 700, fontSize: 13 }}>Tổng cộng</td>
                <td className="num" style={{ padding: "8px 6px", fontWeight: 700, fontSize: 13, textAlign: "right" }}>{fmtVND(total)}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 40 }}>
            <div style={{ textAlign: "center", fontSize: 12.5, width: 240 }}>
              <div style={{ marginBottom: 4 }}>Ngày ... tháng ... năm ...</div>
              <div style={{ fontWeight: 700, marginBottom: 56 }}>NGƯỜI ĐẠI DIỆN HỘ KINH DOANH/<br />CÁ NHÂN KINH DOANH</div>
              <div style={{ color: C.muted, fontSize: 11.5 }}>(Ký, ghi rõ họ tên, đóng dấu nếu có)</div>
              {info.representative && <div style={{ marginTop: 4, fontWeight: 600 }}>{info.representative}</div>}
            </div>
          </div>

          <div className="no-print" style={{ marginTop: 26, fontSize: 11.5, color: C.muted, borderTop: `1px dashed ${C.borderStrong}`, paddingTop: 12 }}>
            Sổ được lập tự động từ dữ liệu đơn hàng trong phần mềm, theo đúng bố cục Mẫu số S1a-HKD (Thông tư 152/2025/TT-BTC). Vui lòng đối chiếu với kế toán/cơ quan thuế trước khi sử dụng chính thức.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===========================================================
   NHÂN VIÊN — quản lý tài khoản đăng nhập (chỉ Chủ shop)
   Lưu ý bảo mật: mã PIN chỉ để phân biệt người thao tác trong
   nội bộ shop, không phải xác thực cấp doanh nghiệp.
=========================================================== */
function StaffPage({ staff, persist, currentUser, showToast }) {
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const openAdd = () => setModal({ mode: "add", data: { name: "", pin: "", role: "staff" } });
  const openEdit = (s) => setModal({ mode: "edit", data: { ...s } });

  const save = async (data) => {
    if (!data.name.trim()) { showToast("Vui lòng nhập tên nhân viên", "coral"); return; }
    if (!/^\d{4,8}$/.test(data.pin)) { showToast("Mã PIN cần 4-8 chữ số", "coral"); return; }
    if (modal.mode === "add") { await persist([...staff, { ...data, id: uid() }]); showToast("Đã thêm tài khoản"); }
    else { await persist(staff.map((s) => (s.id === data.id ? data : s))); showToast("Đã cập nhật tài khoản"); }
    setModal(null);
  };
  const doDelete = async (id) => {
    if (id === currentUser.id) { showToast("Không thể xoá tài khoản đang đăng nhập", "coral"); setConfirmDelete(null); return; }
    await persist(staff.filter((s) => s.id !== id));
    setConfirmDelete(null);
    showToast("Đã xoá tài khoản", "coral");
  };

  return (
    <div>
      <PageHeader module="staff" eyebrow="QUẢN TRỊ" title="Nhân viên" action={<Button variant="accent" onClick={openAdd}><Plus size={16} /> Thêm tài khoản</Button>} />
      <div style={{ background: C.inkFaint, borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 12.5, color: C.inkSoft }}>
        Mã PIN chỉ để phân biệt ai đang thao tác trong shop, không phải bảo mật cấp doanh nghiệp — mọi tài khoản vẫn dùng chung một nơi lưu trữ dữ liệu.
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead><tr style={{ background: C.paperAlt }}>
              {["Tên", "Vai trò", "Mã PIN", ""].map((h, i) => (
                <th key={i} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "12px 14px", fontWeight: 500 }}>{s.name} {s.id === currentUser.id && <span style={{ fontSize: 11, color: C.muted }}>(bạn)</span>}</td>
                  <td style={{ padding: "12px 14px" }}><Badge tone={s.role === "admin" ? "muted" : "mint"}>{s.role === "admin" ? "Chủ shop" : "Nhân viên"}</Badge></td>
                  <td className="num" style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>••••</td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <IconBtn onClick={() => openEdit(s)} title="Sửa"><Pencil size={14} /></IconBtn>
                      <IconBtn onClick={() => setConfirmDelete(s)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal && (
        <Modal title={modal.mode === "add" ? "Thêm tài khoản" : "Sửa tài khoản"} onClose={() => setModal(null)} accent={C.ink}>
          <StaffForm data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá tài khoản?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>Xoá tài khoản <strong>{confirmDelete.name}</strong>?</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function StaffForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Tên hiển thị"><input style={inputStyle} value={f.name} onChange={set("name")} autoFocus /></Field>
      <Field label="Mã PIN (4-8 chữ số)"><input style={inputStyle} value={f.pin} onChange={set("pin")} inputMode="numeric" placeholder="VD: 1234" /></Field>
      <Field label="Vai trò">
        <select style={inputStyle} value={f.role} onChange={set("role")}>
          <option value="staff">Nhân viên — quyền bán hàng cơ bản</option>
          <option value="admin">Chủ shop — toàn quyền</option>
        </select>
      </Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}
