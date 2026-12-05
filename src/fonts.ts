import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';

export const poppins = loadPoppins('normal', {weights: ['300', '500'], subsets: ['latin']}).fontFamily;
export const montserrat = loadMontserrat('normal', {weights: ['800', '900'], subsets: ['latin']}).fontFamily;
