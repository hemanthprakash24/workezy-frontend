type Page={path:string;title:string;heading:string;description:string};
export const origin:string;
export const share:string;
export function metadata(page?:Page):{title:string;url?:string;names:Record<string,string|undefined>;properties:Record<string,string|undefined>};
export function buildSchema(page:Page,pages:Page[]):Record<string,unknown>;
